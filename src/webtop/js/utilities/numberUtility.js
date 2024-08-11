export function round(num, per) {
    let n = Math.pow(10, per);
    return Math.round(num * n) / n;
}
