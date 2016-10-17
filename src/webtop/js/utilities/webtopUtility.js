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
    return '#00B050';
}

export function getYellowColor() {
    return '#FAC200';
}

export function getRedColor() {
    return 'red';
}

export function getGrayColor() {
    return 'gray';
}

export function getGreyishColor() {
    return '#CDCDCD';
}

export function getFuchsiaColor() {
    return 'fuchsia';
}

export function getBlackColor() {
    return 'black';
}

export function getPurpleColor() {
    return 'purple';
}

export function getBrownColor() {
    return '#330033';
}

export function getFirstNav(shopId,lang){
    return [{
        id: 'summary',
        url: `/shops/${shopId}/summary`,
        name: lang.summaryCharts
    },{
        id: 'parts',
        url: `/shops/${shopId}/parts`,
        name: lang.part
    },{
        id: 'stations',
        url: `/shops/${shopId}/stations`,
        name: lang.fixture
    }];
}

export function getPart() {
    
}

export function getPartPermissionsByPartId(groups,partId,permissions){
    groups.map(group => {
        const type = group.get('type'),id = group.get('id'),subGroups = group.get('subGroups');
        if (type == 'part' && id == partId) {
            permissions = group.get('permissions');
            return;
        }
        if(subGroups){
            getPartPermissionsByPartId(subGroups,partId,permissions);
        }
    });
}

export function setLocalStorageItem(key,value){
    localStorage.setItem(key,value);
}

export function getLocalStorageItem(key,value){
    if(value){
        return localStorage.getItem(key,value);
    }else{
        return localStorage.getItem(key);
    }
}

export function removeLocalStorageItem(key){
    localStorage.removeItem(key);
}

export function clearLocalStorage(){
    localStorage.clear();
}

export function jsonParse(value){
    try{
        value = JSON.parse(value);
    }catch(err){
        console.error(err);
        value = null;
    }finally{
        return value;
    }
}

function unsafeEvalJSON(value) {
    return eval('(' + value + ')');
}

export function parseJSV(value) {
    return unsafeEvalJSON(value);
}

export function addEventHandler(type,func){
    if(window.addEventListener){
        window.addEventListener(type, func);
    }else if(window.attachEvent){
        window.attachEvent("on" + type, func);
    }else{
        window["on" + type] = func;
    }
}

export function removeEventHandler(type, func) {
    if (window.removeEventListener){
        window.removeEventListener(type, func);
    } else if (window.detachEvent){
        window.detachEvent("on" + type, func);
    }else {
        delete window["on" + type];
    }
}

export const apiPath = "/api/v1";