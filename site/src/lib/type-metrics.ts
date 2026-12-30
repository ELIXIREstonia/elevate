export function px(value: string) {
  return Math.round(parseFloat(value) * 10) / 10;
}

export function hexColour(rgb: string) {
  const values = rgb.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  if (!values) return rgb;
  return '#' + values.slice(1).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function textMetrics(element: Element) {
  const style = getComputedStyle(element);
  return {
    family: style.fontFamily.split(',')[0].replace(/['"]| Variable/g, ''),
    weight: style.fontWeight,
    tracking: style.letterSpacing === 'normal' ? 0 : Number(parseFloat(style.letterSpacing).toFixed(2)),
    size: px(style.fontSize),
    leading: style.lineHeight === 'normal' ? 'auto' : px(style.lineHeight),
    colour: hexColour(style.color),
  };
}

export function gridMetrics(grid: HTMLElement) {
  const style = getComputedStyle(grid);
  return {
    columns: Number(style.getPropertyValue('--columns')),
    gap: px(style.columnGap),
    width: Math.round(grid.getBoundingClientRect().width),
    step: px(style.getPropertyValue('--unit')),
  };
}
