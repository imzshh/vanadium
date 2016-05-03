import Cookies from 'cookies-js';

const COOKIES_KEY_ACCESS_TOKEN = 'v_access_token';

export function getAccessToken() {
    return Cookies.get(COOKIES_KEY_ACCESS_TOKEN);
}

export function setAccessToken(accessToken) {
    Cookies.set(COOKIES_KEY_ACCESS_TOKEN, accessToken, {
        path: '/'
    });
}

export function clearAccessToken() {
    Cookies.expire(COOKIES_KEY_ACCESS_TOKEN);
}

export function getGreenColor() {
    return 'green';
}

export function getYellowColor() {
    return 'yellow';
}

export function getRedColor() {
    return 'red';
}

export function getGrayColor() {
    return 'gray';
}

export function getFuchsiaColor() {
    return 'fuchsia';
}

export const apiPath = "/api/v1";