export const sportsSeatNumbers = text => String(text ?? '').normalize('NFKC').split(/[、,，\s]+/)
  .filter(token => /^\d+號?$/.test(token)).map(token => parseInt(token, 10)).filter(number => number > 0)
