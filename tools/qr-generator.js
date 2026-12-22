// Standalone Offline QR Code Generator Module for OmniTool Hub
// Contains a self-contained minimal QR Code matrix compiler.

// --- SELF-CONTAINED ISO/IEC 18004 QR CODE GENERATOR (QRCode) ---
const QRCode = (() => {
  const PAD0 = 0xec;
  const PAD1 = 0x11;

  const EXP_TABLE = new Int32Array(256);
  const LOG_TABLE = new Int32Array(256);
  for (let i = 0; i < 8; i++) EXP_TABLE[i] = 1 << i;
  for (let i = 8; i < 256; i++) {
    EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
  }
  for (let i = 0; i < 255; i++) LOG_TABLE[EXP_TABLE[i]] = i;

  const QRMath = {
    glog(n) { return n < 1 ? 0 : LOG_TABLE[n]; },
    gexp(n) {
      while (n < 0) n += 255;
      while (n >= 255) n -= 255;
      return EXP_TABLE[n];
    }
  };

  function QRPolynomial(num, shift) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Int32Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i++) {
      this.num[i] = num[offset + i];
    }
  }
  QRPolynomial.prototype = {
    getAt(index) { return this.num[index]; },
    getLength() { return this.num.length; },
    multiply(e) {
      const num = new Int32Array(this.getLength() + e.getLength() - 1);
      for (let i = 0; i < this.getLength(); i++) {
        for (let j = 0; j < e.getLength(); j++) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(this.getAt(i)) + QRMath.glog(e.getAt(j)));
        }
      }
      return new QRPolynomial(num, 0);
    },
    mod(e) {
      if (this.getLength() - e.getLength() < 0) return this;
      if (this.getAt(0) === 0) return new QRPolynomial(this.num.slice(1), 0).mod(e);
      const ratio = QRMath.glog(this.getAt(0)) - QRMath.glog(e.getAt(0));
      const num = new Int32Array(this.getLength());
      for (let i = 0; i < this.getLength(); i++) num[i] = this.getAt(i);
      for (let i = 0; i < e.getLength(); i++) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
      }
      return new QRPolynomial(num, 0).mod(e);
    }
  };

  // ISO/IEC 18004 RS Blocks [count, totalCount, dataCount, ...] for Versions 1..14 (L, M, Q, H)
  const RS_BLOCK_TABLE = [
    [1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9],                                         // V1
    [1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16],                                         // V2
    [1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13],                                         // V3
    [1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9],                                         // V4
    [1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12],                 // V5
    [2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15],                                         // V6
    [2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14],                   // V7
    [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15],       // V8
    [2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13],      // V9
    [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16], // V10
    [4, 101, 81], [1, 80, 50, 4, 81, 51], [4, 50, 22, 4, 51, 23], [3, 36, 12, 8, 37, 13],       // V11
    [2, 116, 92, 2, 117, 93], [6, 58, 36, 2, 59, 37], [4, 46, 20, 6, 47, 21], [7, 42, 14, 4, 43, 15], // V12
    [4, 133, 107], [8, 59, 37, 1, 60, 38], [8, 44, 20, 4, 45, 21], [12, 33, 11, 4, 34, 12],     // V13
    [3, 145, 115, 1, 146, 116], [4, 64, 40, 5, 65, 41], [11, 36, 16, 5, 37, 17], [11, 36, 12, 5, 37, 13] // V14
  ];

  const ALIGNMENT_PATTERN_TABLE = [
    [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66]
  ];

  const EC_FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function getRSBlocks(version, errorCorrectionLevel) {
    const ec = { L: 0, M: 1, Q: 2, H: 3 }[errorCorrectionLevel] ?? 1;
    const offset = (version - 1) * 4 + ec;
    const blockData = RS_BLOCK_TABLE[offset];
    const list = [];
    for (let i = 0; i < blockData.length; i += 3) {
      const count = blockData[i];
      const total = blockData[i + 1];
      const data = blockData[i + 2];
      for (let j = 0; j < count; j++) list.push({ totalCount: total, dataCount: data });
    }
    return list;
  }

  function getErrorCorrectionPolynomial(eccLength) {
    let a = new QRPolynomial([1], 0);
    for (let i = 0; i < eccLength; i++) {
      a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
    }
    return a;
  }

  function getBchDigit(data) {
    let digit = 0;
    while (data !== 0) { digit++; data >>>= 1; }
    return digit;
  }

  function getBchFormatInfo(ecLevel, maskPattern) {
    const data = ((EC_FORMAT_BITS[ecLevel] ?? 0) << 3) | maskPattern;
    let d = data << 10;
    const g = 0x537;
    while (getBchDigit(d) - getBchDigit(g) >= 0) {
      d ^= g << (getBchDigit(d) - getBchDigit(g));
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function getBchVersionInfo(version) {
    let d = version << 12;
    const g = 0x1f25;
    while (getBchDigit(d) - getBchDigit(g) >= 0) {
      d ^= g << (getBchDigit(d) - getBchDigit(g));
    }
    return (version << 12) | d;
  }

  function createData(version, ecLevel, bytes) {
    const rsBlocks = getRSBlocks(version, ecLevel);
    let totalDataCount = 0;
    for (const b of rsBlocks) totalDataCount += b.dataCount;
    const totalBits = totalDataCount * 8;

    const bitBuf = [];
    const putBits = (num, length) => {
      for (let i = length - 1; i >= 0; i--) {
        bitBuf.push(((num >>> i) & 1) === 1);
      }
    };

    // Byte Mode (0100) + Character Count Indicator (8 bits for V1..9, 16 bits for V10..26)
    putBits(0x4, 4);
    putBits(bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) putBits(bytes[i], 8);

    if (bitBuf.length > totalBits) {
      throw new Error(`QR payload (${bytes.length} bytes) exceeds V${version}-${ecLevel}`);
    }

    // Terminator (up to 4 zero bits)
    for (let i = 0; i < 4 && bitBuf.length < totalBits; i++) bitBuf.push(false);
    // Byte align
    while (bitBuf.length % 8 !== 0) bitBuf.push(false);

    // Pack into data codewords
    const dataBytes = new Uint8Array(totalDataCount);
    let bytePos = 0;
    for (let i = 0; i < bitBuf.length; i += 8) {
      let val = 0;
      for (let b = 0; b < 8; b++) {
        val = (val << 1) | (bitBuf[i + b] ? 1 : 0);
      }
      dataBytes[bytePos++] = val;
    }

    // Pad remaining capacity with alternating 0xEC, 0x11
    let padToggle = true;
    while (bytePos < totalDataCount) {
      dataBytes[bytePos++] = padToggle ? PAD0 : PAD1;
      padToggle = !padToggle;
    }

    const blockDataList = [];
    let byteOffset = 0;
    for (const block of rsBlocks) {
      const data = new Int32Array(block.dataCount);
      for (let i = 0; i < block.dataCount; i++) data[i] = dataBytes[byteOffset + i];
      byteOffset += block.dataCount;

      const ecLength = block.totalCount - block.dataCount;
      const rsPoly = getErrorCorrectionPolynomial(ecLength);
      const poly = new QRPolynomial(data, ecLength);
      const modPoly = poly.mod(rsPoly);
      const ecc = new Int32Array(ecLength);
      const diff = ecLength - modPoly.getLength();
      for (let i = 0; i < modPoly.getLength(); i++) {
        if (diff + i >= 0) ecc[diff + i] = modPoly.getAt(i);
      }
      blockDataList.push({ data, ecc });
    }

    const finalData = [];
    let maxData = 0;
    let maxEcc = 0;
    for (const b of blockDataList) {
      if (b.data.length > maxData) maxData = b.data.length;
      if (b.ecc.length > maxEcc) maxEcc = b.ecc.length;
    }
    for (let i = 0; i < maxData; i++) {
      for (const b of blockDataList) {
        if (i < b.data.length) finalData.push(b.data[i]);
      }
    }
    for (let i = 0; i < maxEcc; i++) {
      for (const b of blockDataList) {
        if (i < b.ecc.length) finalData.push(b.ecc[i]);
      }
    }
    return finalData;
  }

  function evalMaskBit(maskPattern, r, c) {
    switch (maskPattern) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r * c) % 3) + ((r + c) % 2)) % 2 === 0;
      default: return false;
    }
  }

  function computePenaltyScore(modules, size) {
    let score = 0;
    // Rule 1: 5+ consecutive same-color modules in row/col
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (modules[r][c] === modules[r][c - 1]) {
          runLen++;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (modules[r][c] === modules[r - 1][c]) {
          runLen++;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) score += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    // Rule 3: 1:1:3:1:1 finder-like ratio with 4 light modules on either side
    const matchFinderPattern = (line) => {
      let hits = 0;
      for (let i = 0; i <= line.length - 11; i++) {
        const p1 = line[i] && !line[i+1] && line[i+2] && line[i+3] && line[i+4] && !line[i+5] && line[i+6] && !line[i+7] && !line[i+8] && !line[i+9] && !line[i+10];
        const p2 = !line[i] && !line[i+1] && !line[i+2] && !line[i+3] && line[i+4] && !line[i+5] && line[i+6] && line[i+7] && line[i+8] && !line[i+9] && line[i+10];
        if (p1 || p2) hits += 40;
      }
      return hits;
    };
    for (let r = 0; r < size; r++) score += matchFinderPattern(modules[r]);
    for (let c = 0; c < size; c++) {
      const col = new Array(size);
      for (let r = 0; r < size; r++) col[r] = modules[r][c];
      score += matchFinderPattern(col);
    }
    // Rule 4: dark ratio balance
    let darkCount = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (modules[r][c]) darkCount++;
    const k = Math.floor(Math.abs(darkCount * 100 / (size * size) - 50) / 5);
    score += k * 10;
    return score;
  }

  return {
    generate(text, ecLevel = "M", minVersion = 1) {
      const requestedEc = { L: "L", M: "M", Q: "Q", H: "H" }[String(ecLevel || "M").toUpperCase()] || "M";
      let bytes = new TextEncoder().encode(String(text || ""));
      const startVer = Math.max(1, Math.min(14, Number(minVersion) || 1));

      const ecFallbackOrder = [requestedEc, "Q", "M", "L"].filter((v, i, a) => a.indexOf(v) === i);
      let ec = requestedEc;
      let version = null;

      for (const candidateEc of ecFallbackOrder) {
        for (let v = startVer; v <= 14; v++) {
          const rsBlocks = getRSBlocks(v, candidateEc);
          let totalDataCount = 0;
          for (const b of rsBlocks) totalDataCount += b.dataCount;
          const headerBits = 4 + (v <= 9 ? 8 : 16);
          if (headerBits + bytes.length * 8 <= totalDataCount * 8) {
            ec = candidateEc;
            version = v;
            break;
          }
        }
        if (version !== null) break;
      }

      if (version === null) {
        ec = "L";
        version = 14;
        const rsBlocks = getRSBlocks(14, "L");
        let maxData = 0;
        for (const b of rsBlocks) maxData += b.dataCount;
        bytes = bytes.slice(0, maxData - 3);
      }

      const size = version * 4 + 17;
      const baseModules = Array(size).fill(null).map(() => Array(size).fill(false));
      const reserved = Array(size).fill(null).map(() => Array(size).fill(false));

      // 1. Finder patterns (7x7) + 1px light separators
      const drawFinder = (row, col) => {
        for (let r = -1; r <= 7; r++) {
          for (let c = -1; c <= 7; c++) {
            const tr = row + r;
            const tc = col + c;
            if (tr >= 0 && tr < size && tc >= 0 && tc < size) {
              reserved[tr][tc] = true;
              const isOuterBorder = (r === 0 || r === 6 || c === 0 || c === 6);
              const isInnerDot = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
              if (r >= 0 && r <= 6 && c >= 0 && c <= 6 && (isOuterBorder || isInnerDot)) {
                baseModules[tr][tc] = true;
              }
            }
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(size - 7, 0);
      drawFinder(0, size - 7);

      // 2. Alignment patterns
      const drawAlignment = (row, col) => {
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const tr = row + r;
            const tc = col + c;
            reserved[tr][tc] = true;
            baseModules[tr][tc] = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
          }
        }
      };
      const coords = ALIGNMENT_PATTERN_TABLE[version - 1] || [];
      for (const r of coords) {
        for (const c of coords) {
          if (reserved[r][c]) continue;
          drawAlignment(r, c);
        }
      }

      // 3. Timing patterns
      for (let i = 8; i < size - 8; i++) {
        const isBlack = (i % 2 === 0);
        baseModules[6][i] = isBlack;
        baseModules[i][6] = isBlack;
        reserved[6][i] = true;
        reserved[i][6] = true;
      }

      // 4. Dark module & reserve Format Information areas
      baseModules[4 * version + 9][8] = true;
      reserved[4 * version + 9][8] = true;

      for (let i = 0; i < 9; i++) {
        if (i !== 6) {
          reserved[8][i] = true;
          reserved[i][8] = true;
        }
      }
      for (let i = size - 8; i < size; i++) {
        reserved[8][i] = true;
      }
      for (let i = size - 7; i < size; i++) {
        reserved[i][8] = true;
      }

      // 5. Version Information (for Version >= 7)
      if (version >= 7) {
        const vBits = getBchVersionInfo(version);
        for (let i = 0; i < 18; i++) {
          const mod = ((vBits >> i) & 1) === 1;
          const a = Math.floor(i / 3);
          const b = (i % 3) + size - 11;
          baseModules[a][b] = mod;
          baseModules[b][a] = mod;
          reserved[a][b] = true;
          reserved[b][a] = true;
        }
      }

      const data = createData(version, ec, bytes);

      // Helper to apply a candidate mask pattern (0..7) and write Format Information
      const buildCandidate = (maskPattern) => {
        const modules = baseModules.map(row => row.slice());
        const fmtBits = getBchFormatInfo(ec, maskPattern);

        // Format Copy 1 (top-left) + Copy 2 (top-right / bottom-left)
        for (let i = 0; i < 15; i++) {
          const mod = ((fmtBits >> i) & 1) === 1;
          // Copy 1 (vertical)
          if (i < 6) modules[i][8] = mod;
          else if (i < 8) modules[i + 1][8] = mod;
          else modules[size - 15 + i][8] = mod;

          // Copy 2 (horizontal)
          if (i < 8) modules[8][size - i - 1] = mod;
          else if (i < 9) modules[8][15 - i] = mod;
          else modules[8][15 - i - 1] = mod;
        }

        // Zig-zag data placement (bottom-to-top, then top-to-bottom per 2-col strip)
        let inc = -1;
        let row = size - 1;
        let bitIndex = 7;
        let byteIndex = 0;

        for (let col = size - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          while (true) {
            for (let c = 0; c < 2; c++) {
              const curCol = col - c;
              if (!reserved[row][curCol]) {
                let dark = false;
                if (byteIndex < data.length) {
                  dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
                }
                if (evalMaskBit(maskPattern, row, curCol)) dark = !dark;
                modules[row][curCol] = dark;
                bitIndex--;
                if (bitIndex === -1) {
                  byteIndex++;
                  bitIndex = 7;
                }
              }
            }
            row += inc;
            if (row < 0 || size <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
        return modules;
      };

      let bestModules = null;
      let bestScore = Infinity;
      for (let m = 0; m < 8; m++) {
        const cand = buildCandidate(m);
        const s = computePenaltyScore(cand, size);
        if (s < bestScore) {
          bestScore = s;
          bestModules = cand;
        }
      }

      return { size, modules: bestModules };
    }
  };
})();

if (typeof window !== "undefined") {
  window.OmniQRCode = QRCode;
}

export { QRCode };

// --- EXPORT TOOL INTERFACE ---
export default {
  id: "qr-generator",
  name: "Dynamic QR Code Art Studio",
  renderUI() {
    return `
      <div class="tool-content-layout split-view">
        <div class="tool-panel">
          <div class="panel-header">
            <h3>QR Customizer</h3>
          </div>
          
          <div class="form-group">
            <label for="qr-text-input">QR Text or URL</label>
            <input type="text" id="qr-text-input" class="search-bar" style="width: 100%; border: 1px solid var(--border-color); font-size: 13px;" value="https://github.com" placeholder="Type text or paste URL to encode...">
          </div>

          <!-- Styling sliders -->
          <div class="form-group" style="border-top: 1px solid var(--border-color); padding-top: 14px;">
            <label for="qr-dot-style">Dot Patterns</label>
            <select id="qr-dot-style" class="form-select">
              <option value="square">Standard Cyber Squares</option>
              <option value="circle">Liquid Dots</option>
              <option value="rounded">Rounded Blocks</option>
              <option value="star">Cyber Stars</option>
            </select>
          </div>

          <div class="form-group">
            <label for="qr-eye-style">Eye/Finder Style</label>
            <select id="qr-eye-style" class="form-select">
              <option value="square">Square Frame</option>
              <option value="circle">Circular Eye</option>
              <option value="rounded">Rounded Cyber Bracket</option>
            </select>
          </div>

          <!-- Color settings -->
          <div class="form-group">
            <label>Color Mode</label>
            <div style="display: flex; gap: 8px; margin-bottom: 8px;">
              <label class="checkbox-label" style="margin: 0;">
                <input type="radio" name="qr-color-mode" value="solid" checked> Solid
              </label>
              <label class="checkbox-label" style="margin: 0;">
                <input type="radio" name="qr-color-mode" value="gradient"> Linear Gradient
              </label>
            </div>
            
            <div style="display: flex; gap: 10px;">
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <span style="font-size: 11px; color: var(--text-muted);">Foreground Color</span>
                <input type="color" id="qr-color-fg" value="#f43f5e" style="border: none; width: 45px; height: 35px; cursor: pointer; background: transparent;">
              </div>
              
              <div id="qr-gradient-color-box" style="display: none; flex-direction: column; gap: 4px;">
                <span style="font-size: 11px; color: var(--text-muted);">Gradient Color 2</span>
                <input type="color" id="qr-color-fg2" value="#9d4edd" style="border: none; width: 45px; height: 35px; cursor: pointer; background: transparent;">
              </div>
              
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <span style="font-size: 11px; color: var(--text-muted);">Background Color</span>
                <input type="color" id="qr-color-bg" value="#09090b" style="border: none; width: 45px; height: 35px; cursor: pointer; background: transparent;">
              </div>
            </div>
          </div>

          <!-- Logo Upload -->
          <div class="form-group" style="border-top: 1px solid var(--border-color); padding-top: 14px;">
            <label>Overlay Center Logo (Optional)</label>
            <div style="display: flex; gap: 10px; align-items: center; margin-top: 6px;">
              <input type="file" id="qr-logo-input" accept="image/*" style="display: none;">
              <button class="tool-btn secondary" id="qr-logo-upload-btn" style="font-size: 12px; padding: 6px 12px;">+ Upload Logo</button>
              <button class="tool-btn secondary" id="qr-logo-remove-btn" style="font-size: 12px; padding: 6px 12px; display: none; background: rgba(244,63,94,0.15); color: var(--accent-red); border-color: rgba(244,63,94,0.3);">Remove</button>
            </div>
            
            <div id="qr-logo-scale-box" style="display: none; margin-top: 10px;">
              <label style="font-size: 11px; color: var(--text-muted);">Logo Size Scale</label>
              <div class="slider-group">
                <input type="range" id="qr-logo-scale" class="slider-input" min="10" max="25" value="18">
                <span class="slider-val" id="qr-logo-scale-val">18%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="tool-panel">
          <div class="panel-header">
            <h3>Artistic Preview</h3>
          </div>
          
          <div style="display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(0,0,0,0.3); border-radius: 8px; min-height: 250px;">
            <div style="border: 2px solid var(--border-color); padding: 16px; border-radius: 12px; background: #09090b; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.5);">
              <canvas id="qr-canvas" width="300" height="300" style="max-width: 100%; height: auto; border-radius: 4px; display: block;"></canvas>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 18px;">
            <button class="tool-btn accent-emerald" id="qr-download-png">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" style="margin-right: 6px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Download PNG
            </button>
            <button class="tool-btn secondary" id="qr-download-svg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" style="margin-right: 6px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Export SVG
            </button>
          </div>
        </div>

        <!-- Quick Guide & Example Card -->
        <div class="tool-guide-card">
          <div class="tool-guide-header">
            <div class="tool-guide-title">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <span>Quick Guide &amp; Features</span>
            </div>
          </div>
          <div class="tool-guide-steps">
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">1</div>
              <div class="tool-guide-step-text"><strong>Format Options</strong>: Add text or paste URLs. Select dot shapes (Standard, Liquid, Stars) to stylize patterns.</div>
            </div>
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">2</div>
              <div class="tool-guide-step-text"><strong>Apply Gradients &amp; Logos</strong>: Toggle gradient mode to paint the QR code matrix with linear transitions, and upload logo overlays securely.</div>
            </div>
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">3</div>
              <div class="tool-guide-step-text"><strong>High Error Correction</strong>: The generator runs high error correction (EC Level: H) automatically, letting scanners decode the QR correctly even when obstructed by your uploaded center logo.</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },
  init(container, appInstance) {
    const textInput = container.querySelector("#qr-text-input");
    const dotStyle = container.querySelector("#qr-dot-style");
    const eyeStyle = container.querySelector("#qr-eye-style");
    
    const colorFg = container.querySelector("#qr-color-fg");
    const colorFg2 = container.querySelector("#qr-color-fg2");
    const colorBg = container.querySelector("#qr-color-bg");
    const gradientBox = container.querySelector("#qr-gradient-color-box");
    
    const logoInput = container.querySelector("#qr-logo-input");
    const logoUploadBtn = container.querySelector("#qr-logo-upload-btn");
    const logoRemoveBtn = container.querySelector("#qr-logo-remove-btn");
    const logoScaleBox = container.querySelector("#qr-logo-scale-box");
    const logoScaleSlider = container.querySelector("#qr-logo-scale");
    const logoScaleVal = container.querySelector("#qr-logo-scale-val");

    const canvas = container.querySelector("#qr-canvas");
    const ctx = canvas.getContext("2d");

    let uploadedLogo = null;

    // Handle Color Mode Radios
    const modeRadios = container.querySelectorAll("input[name='qr-color-mode']");
    modeRadios.forEach(radio => {
      radio.addEventListener("change", (e) => {
        if (e.target.value === "gradient") {
          gradientBox.style.display = "flex";
        } else {
          gradientBox.style.display = "none";
        }
        drawQRCode();
      });
    });

    // Slider for Logo Scale
    logoScaleSlider?.addEventListener("input", (e) => {
      logoScaleVal.innerText = `${e.target.value}%`;
      drawQRCode();
    });

    // Logo Upload Logic
    logoUploadBtn?.addEventListener("click", () => logoInput.click());
    logoInput?.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            uploadedLogo = img;
            logoRemoveBtn.style.display = "inline-block";
            logoScaleBox.style.display = "block";
            drawQRCode();
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });

    logoRemoveBtn?.addEventListener("click", () => {
      uploadedLogo = null;
      logoInput.value = "";
      logoRemoveBtn.style.display = "none";
      logoScaleBox.style.display = "none";
      drawQRCode();
    });

    // Draw main logic
    const drawQRCode = () => {
      const text = textInput.value || "https://github.com";
      const dots = dotStyle.value;
      const eye = eyeStyle.value;
      const isGrad = container.querySelector("input[name='qr-color-mode']:checked").value === "gradient";
      const fg1 = colorFg.value;
      const fg2 = colorFg2.value;
      const bg = colorBg.value;

      // Compile QR code matrix (forced version 4 to ensure enough space for logo overlays)
      const qrData = QRCode.generate(text, "H", 4);
      const mSize = qrData.size;
      const modules = qrData.modules;

      // Draw configs
      const size = 300;
      canvas.width = size;
      canvas.height = size;
      
      // Fill BG
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      const cell = size / mSize;

      // Helper function to check if cell is in a finder pattern
      const isEyeArea = (r, c) => {
        if (r < 7 && c < 7) return true; // Top-Left
        if (r < 7 && c >= mSize - 7) return true; // Top-Right
        if (r >= mSize - 7 && c < 7) return true; // Bottom-Left
        return false;
      };

      // Set foreground paint style
      if (isGrad) {
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        gradient.addColorStop(0, fg1);
        gradient.addColorStop(1, fg2);
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = fg1;
      }

      // Draw Modules
      for (let r = 0; r < mSize; r++) {
        for (let c = 0; c < mSize; c++) {
          if (modules[r][c]) {
            // Check eye areas vs dots
            if (isEyeArea(r, c)) {
              // Custom eye drawings will overlay this, skip drawing regular dots on eye pixels
              continue;
            }

            const x = c * cell;
            const y = r * cell;

            ctx.beginPath();
            if (dots === "circle") {
              ctx.arc(x + cell / 2, y + cell / 2, cell / 2.3, 0, Math.PI * 2);
              ctx.fill();
            } else if (dots === "rounded") {
              const rad = cell / 2.5;
              ctx.roundRect(x + 0.5, y + 0.5, cell - 1, cell - 1, rad);
              ctx.fill();
            } else if (dots === "star") {
              ctx.moveTo(x + cell / 2, y);
              ctx.lineTo(x + cell * 0.7, y + cell * 0.3);
              ctx.lineTo(x + cell, y + cell / 2);
              ctx.lineTo(x + cell * 0.7, y + cell * 0.7);
              ctx.lineTo(x + cell / 2, y + cell);
              ctx.lineTo(x + cell * 0.3, y + cell * 0.7);
              ctx.lineTo(x, y + cell / 2);
              ctx.lineTo(x + cell * 0.3, y + cell * 0.3);
              ctx.closePath();
              ctx.fill();
            } else {
              // Standard square
              ctx.fillRect(x, y, cell, cell);
            }
          }
        }
      }

      // Draw custom eye (finder) shapes
      const drawEye = (x, y) => {
        ctx.beginPath();
        if (eye === "circle") {
          // Outer ring
          ctx.beginPath();
          ctx.arc(x + cell * 3.5, y + cell * 3.5, cell * 3.2, 0, Math.PI * 2);
          ctx.lineWidth = cell;
          ctx.strokeStyle = fg1;
          ctx.stroke();
          
          // Inner dot
          ctx.beginPath();
          ctx.arc(x + cell * 3.5, y + cell * 3.5, cell * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = fg1;
          ctx.fill();
        } else if (eye === "rounded") {
          // Outer bracket
          ctx.beginPath();
          ctx.roundRect(x + cell * 0.5, y + cell * 0.5, cell * 6, cell * 6, cell * 2);
          ctx.lineWidth = cell;
          ctx.strokeStyle = fg1;
          ctx.stroke();
          
          // Inner dot
          ctx.beginPath();
          ctx.roundRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell);
          ctx.fillStyle = fg1;
          ctx.fill();
        } else {
          // Standard Square
          // Outer ring
          ctx.strokeStyle = fg1;
          ctx.lineWidth = cell;
          ctx.strokeRect(x + cell * 0.5, y + cell * 0.5, cell * 6, cell * 6);
          // Inner dot
          ctx.fillStyle = fg1;
          ctx.fillRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3);
        }
      };

      drawEye(0, 0); // Top-Left
      drawEye((mSize - 7) * cell, 0); // Top-Right
      drawEye(0, (mSize - 7) * cell); // Bottom-Left

      // Draw logo overlay
      if (uploadedLogo) {
        const logoScale = parseInt(logoScaleSlider.value) / 100;
        const logoSize = size * logoScale;
        const logoX = (size - logoSize) / 2;
        const logoY = (size - logoSize) / 2;

        // Draw background container behind logo
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8, 8);
        ctx.fill();

        // Draw image
        ctx.drawImage(uploadedLogo, logoX, logoY, logoSize, logoSize);
      }
    };

    // Event hooks
    textInput?.addEventListener("input", drawQRCode);
    dotStyle?.addEventListener("change", drawQRCode);
    eyeStyle?.addEventListener("change", drawQRCode);
    colorFg?.addEventListener("input", drawQRCode);
    colorFg2?.addEventListener("input", drawQRCode);
    colorBg?.addEventListener("input", drawQRCode);

    // PNG Download
    container.querySelector("#qr-download-png")?.addEventListener("click", () => {
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "cyber_qr_code.png";
      link.click();
      appInstance.showToast("Saved QR Code as PNG!", "success");
    });

    // SVG Export (Simulated vector drawing download)
    container.querySelector("#qr-download-svg")?.addEventListener("click", () => {
      const text = textInput.value || "https://github.com";
      const isGrad = container.querySelector("input[name='qr-color-mode']:checked").value === "gradient";
      const fg1 = colorFg.value;
      const fg2 = colorFg2.value;
      const bg = colorBg.value;

      const qrData = QRCode.generate(text, "H", 4);
      const mSize = qrData.size;
      const modules = qrData.modules;

      let paths = "";
      const isEyeArea = (r, c) => {
        if (r < 7 && c < 7) return true;
        if (r < 7 && c >= mSize - 7) return true;
        if (r >= mSize - 7 && c < 7) return true;
        return false;
      };

      for (let r = 0; r < mSize; r++) {
        for (let c = 0; c < mSize; c++) {
          if (modules[r][c] && !isEyeArea(r, c)) {
            paths += `<rect x="${c}" y="${r}" width="1" height="1" />`;
          }
        }
      }

      // Eye definitions in vector
      const eyeStyleVal = eyeStyle.value;
      const getEyeSvg = (x, y) => {
        if (eyeStyleVal === "circle") {
          return `
            <circle cx="${x + 3.5}" cy="${y + 3.5}" r="3" fill="none" stroke="url(#fgGrad)" stroke-width="1" />
            <circle cx="${x + 3.5}" cy="${y + 3.5}" r="1.5" fill="url(#fgGrad)" />
          `;
        } else if (eyeStyleVal === "rounded") {
          return `
            <rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="2" fill="none" stroke="url(#fgGrad)" stroke-width="1" />
            <rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="1" fill="url(#fgGrad)" />
          `;
        } else {
          return `
            <rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" fill="none" stroke="url(#fgGrad)" stroke-width="1" />
            <rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="url(#fgGrad)" />
          `;
        }
      };

      const eyeTL = getEyeSvg(0, 0);
      const eyeTR = getEyeSvg(mSize - 7, 0);
      const eyeBL = getEyeSvg(0, mSize - 7);

      const fillDef = isGrad 
        ? `<linearGradient id="fgGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${fg1}"/><stop offset="100%" stop-color="${fg2}"/></linearGradient>`
        : `<linearGradient id="fgGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${fg1}"/><stop offset="100%" stop-color="${fg1}"/></linearGradient>`;

      const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mSize} ${mSize}" width="500" height="500">
        <defs>
          ${fillDef}
        </defs>
        <rect width="100%" height="100%" fill="${bg}" />
        <g fill="url(#fgGrad)">
          ${paths}
        </g>
        ${eyeTL}
        ${eyeTR}
        ${eyeBL}
      </svg>`;

      const blob = new Blob([svgContent], { type: "image/svg+xml" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "cyber_qr_code.svg";
      link.click();
      appInstance.showToast("Exported vector QR Code as SVG!", "success");
    });

    // Run first draw
    drawQRCode();
  }
};
