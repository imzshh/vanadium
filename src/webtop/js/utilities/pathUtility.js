export function combine(path1, path2) {
    if (!path1.endsWith('/')) {
        path1 += '/';
    }

    if (path2.startsWith('/')) {
        path2 = path2.substr(1);
    }

    return path1 + path2;
}

export function parseImgUrl(imageUrl) {
    let url = imageUrl;
    if (imageUrl && imageUrl.substring(0, 16) !== '/download/files?' && imageUrl.substring(0, 22) !== 'data:image/jpg;base64,') {
        url = 'data:image/jpg;base64,' + imageUrl;
    }
    return url;
}
