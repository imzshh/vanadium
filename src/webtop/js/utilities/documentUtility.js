import { getValue } from './objectUtility';
import * as pathUtility from './pathUtility';
import * as webtopUtility from './webtopUtility';

export function getDirectoryPageUrl(directory) {
    return `/organizations/${getValue(directory, 'organizationId')}/documents/directories/${getValue(directory, 'id')}`;
}

export function getFilePageUrl(file) {
    return `/organizations/${getValue(file, 'organizationId')}/documents/files/${getValue(file, 'id')}`;
}

export function getDownloadFileUrl(file, options) {
    let url = pathUtility.combine(webtopUtility.getDownloadServerUrl(), `files/${getValue(file, 'id')}`);
    if (options && options.inline) {
        url += '?inline=true';
    }
    return url;
}
