export function combine(path1, path2) {
  if (!path1.endsWith('/')) {
    path1 += '/';
  }

  if (path2.startsWith('/')) {
    path2 = path2.substr(1);
  }

  return path1 + path2;
}