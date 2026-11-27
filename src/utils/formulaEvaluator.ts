/**
 * Lightweight and safe Excel formula evaluator for MetalFlow Cajetines
 * Supports:
 * - Cell references: A1, B2, C3 (case-insensitive)
 * - Basic arithmetic: +, -, *, /, ^, %
 * - Functions: SUM(A1:A5), AVG(A1:A5), MIN(A1:A5), MAX(A1:A5), ROUND(val, decimals)
 */

export function evaluateFormula(
  formula: string,
  gridData: Record<string, string>,
  visited: Set<string> = new Set()
): string | number {
  if (!formula.startsWith('=')) {
    return formula;
  }

  const expr = formula.substring(1).trim();

  // Helper to resolve cell value
  const getCellValue = (cellRef: string): number => {
    const key = cellRef.toUpperCase();
    if (visited.has(key)) return 0; // Prevent circular references

    const raw = gridData[key];
    if (!raw) return 0;

    if (raw.startsWith('=')) {
      const subVisited = new Set(visited);
      subVisited.add(key);
      const res = evaluateFormula(raw, gridData, subVisited);
      return typeof res === 'number' ? res : parseFloat(res) || 0;
    }

    // Clean number formatting (commas, %, etc.)
    const cleanNum = raw.replace(/,/g, '').replace(/%/g, '');
    const parsed = parseFloat(cleanNum);
    return isNaN(parsed) ? 0 : parsed;
  };

  try {
    // 1. Expand range functions like SUM(A1:A4), AVG(A1:A4)
    let processed = expr.replace(
      /(SUM|AVG|PROMEDIO|MIN|MAX)\(([A-Z]+[0-9]+):([A-Z]+[0-9]+)\)/gi,
      (_, fnName, startCell, endCell) => {
        const startCol = startCell.match(/[A-Z]+/i)[0].toUpperCase();
        const startRow = parseInt(startCell.match(/[0-9]+/)[0]);
        const endCol = endCell.match(/[A-Z]+/i)[0].toUpperCase();
        const endRow = parseInt(endCell.match(/[0-9]+/)[0]);

        const startColCode = startCol.charCodeAt(0);
        const endColCode = endCol.charCodeAt(0);

        const values: number[] = [];
        for (let c = Math.min(startColCode, endColCode); c <= Math.max(startColCode, endColCode); c++) {
          const colLetter = String.fromCharCode(c);
          for (let r = Math.min(startRow, endRow); r <= Math.max(startRow, endRow); r++) {
            values.push(getCellValue(`${colLetter}${r}`));
          }
        }

        const upperFn = fnName.toUpperCase();
        if (upperFn === 'SUM') {
          return `(${values.reduce((a, b) => a + b, 0)})`;
        }
        if (upperFn === 'AVG' || upperFn === 'PROMEDIO') {
          const avg = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
          return `(${avg})`;
        }
        if (upperFn === 'MIN') {
          return `(${Math.min(...values)})`;
        }
        if (upperFn === 'MAX') {
          return `(${Math.max(...values)})`;
        }
        return '0';
      }
    );

    // 2. Handle ROUND(..., decimals)
    processed = processed.replace(
      /ROUND\(([^,]+),\s*([0-9]+)\)/gi,
      'Number(($1).toFixed($2))'
    );

    // 3. Replace individual cell references (e.g. A1, B2) with their numeric values
    processed = processed.replace(/\b([A-Z]+[0-9]+)\b/gi, (match) => {
      const val = getCellValue(match);
      return val.toString();
    });

    // 4. Safe arithmetic evaluation (only allowing numbers, basic operators, and Math)
    // Validate characters: only digits, ., +, -, *, /, (, ), and spaces
    if (!/^[0-9.\s+\-*/()%,]+$/.test(processed)) {
      return '#ERROR!';
    }

    // Replace % operator with /100 if used as percentage
    const cleanExpr = processed.replace(/([0-9.]+)%/g, '($1/100)');

    // Safe mathematical function execution
    // eslint-disable-next-line no-new-func
    const result = Function(`'use strict'; return (${cleanExpr});`)();

    if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
      // Format to maximum 2-4 decimal places if floating
      return Number.isInteger(result) ? result : parseFloat(result.toFixed(4));
    }
    return result ?? '#VALOR!';
  } catch (err) {
    return '#ERROR!';
  }
}
