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

export function isAdminUser(appState) {
    let isAdmin = false;
    if(appState && appState.appLoaded && appState.currentUser){
        const account = appState.currentUser.account;
        const login = appState.currentUser.login;
        if (account === 'admin' || login === 'admin') {
            isAdmin = true;
        }
    }
    return isAdmin;
}

export function isLiteApp(appState) {
    let isLite = false;
    if(appState && appState.appLoaded && appState.license){
        isLite = appState.license.isLite;
    }
    return isLite;
}

export function getSystemPermissions(appState) {
    let permissionObj = {};
    if(appState && appState.appLoaded && appState.currentUser){
        const systemPermissions = appState.currentUser.systemPermissions;
        if(systemPermissions && systemPermissions.length){
            systemPermissions.forEach(item => {
                permissionObj[item.functionCode] = item.permission;
            })
        }
    }
    return permissionObj;
}

export function getFirstNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,lang} = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const partsNav = getPartPermissions(groups);
    const sysPermission = getSystemPermissions(appState);
    const firstNav = [];
    if(isAdmin || sysPermission['PartSummaryReport']){
        firstNav.push({
            id: 'summary',
            url: isLite ? "" : `/summary`,
            name: lang.summaryCharts
        });
    }
    if(isAdmin || (partsNav && partsNav.length)){
        firstNav.push({
            id: 'parts',
            url: `/parts`,
            name: lang.part
        });
    }
    if(isAdmin || sysPermission['DeviceMonitoring']){
        firstNav.push({
            id: 'stations',
            url: isLite ? "" : `/stations`,
            name: lang.frock
        });
    }
    if(isAdmin || sysPermission['IssueFeedback']){
        firstNav.push({
            id: 'PSProcess',
            url: isLite ? "" : `/PSProcess`,
            name: lang.psProcess
        });
    }
    return firstNav;
}

export function getOrganizationManagementNav(data) {
    if(!data){
        return [];
    }
    const {appState,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const organizationManagementNavList = [];
    if(isAdmin || permission){
        if(isAdmin || permission['UserManagement']){
            organizationManagementNavList.push({
                url: '/admin/users',
                name: lang.userManagement,
                key: 'users'
            });
        }
        if(isAdmin || permission['DepartmentManagement']){
            organizationManagementNavList.push({
                url: '/admin/departments',
                name: lang.departmentManagement,
                key: 'departments'
            });
        }
    }
    return organizationManagementNavList;
}

export function getSystemManagementNav(data) {
    if(!data){
        return [];
    }
    const {appState,lang} = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const permission = getSystemPermissions(appState);
    const systemManagementNavList = [];
    if(isAdmin || permission){
        if(!isLite && (isAdmin || permission['ImportingFeeds'])){
            systemManagementNavList.push({
                url: '/admin/importingFeeds',
                name: lang.importingFeedManagement,
                key: 'importingFeeds'
            });
        }
        if(!isLite && (isAdmin || permission['PartPermissionManagement'])){
            systemManagementNavList.push({
                url: '/admin/batchPartPermissions',
                name: lang.batchPermissionsManagement,
                key: 'batchPartPermissions'
            });
        }
        if(isAdmin || permission['MonitoringLevelManagement']){
            systemManagementNavList.push({
                url: '/admin/monitoringLevels',
                name: lang.menuItemMonitoringLevelManagement,
                key: 'monitoringLevels'
            });
        }
        if(!isLite && (isAdmin || permission['IssueTypeManagement'])){
            systemManagementNavList.push({
                url: '/admin/issueTypes',
                name: lang.issueTypeManagement,
                key: 'issueTypes'
            });
        }
        if(!isLite && (isAdmin || permission['IssueReasonManagement'])){
            systemManagementNavList.push({
                url: '/admin/issueReasons',
                name: lang.issueReasonManagement,
                key: 'issueReasons'
            });
        }
        if(isAdmin || permission['ShiftManagement']){
            systemManagementNavList.push({
                url: '/admin/shiftSettings',
                name: lang.shiftManagement,
                key: 'shiftSettings'
            });
        }
        if(isAdmin || permission['StatisticalSettings']){
            systemManagementNavList.push({
                url: '/admin/statisticalSettings',
                name: lang.menuItemStatisticalSettings,
                key: 'statisticalSettings'
            });
        }
        if(!isLite && (isAdmin || permission['OnlineUserManagement'])){
            systemManagementNavList.push({
                url: '/admin/onlineUsers',
                name: lang.onlineUsersManagement,
                key: 'onlineUsers'
            });
        }
        if(isAdmin || permission['SystemConfiguration']){
            systemManagementNavList.push({
                url: '/admin/systemSettings',
                name: lang.systemSettings,
                key: 'systemSettings'
            });
        }
    }
    return systemManagementNavList;
}

export function getDetailsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let detailsNavList = [];
    if(isAdmin || permission["View"]){
        detailsNavList = [{
            url: url + 'qualificationRate',
            label: lang.percentageOfPassReport,
            name: 'qualificationRate'
        },{
            url: url + 'sixSigmaChart',
            label: lang.sixSigmaPercentageOfPass,
            name: 'sixSigmaChart'
        },{
            url: url + 'cpPp',
            label: lang.cpCpkReport,
            name: 'cpPp'
        },{
            url: url + 'cii',
            label: lang.ciiReport,
            name: 'cii'
        },{
            url: url + 'productQuality',
            label: lang.productQualityReport,
            name: 'productQuality'
        },{
            url: url + 'pareto',
            label: lang.paretoChart,
            name: 'pareto'
        },{
            url: url + 'activityManagement',
            label: lang.activity,
            name: 'activityManagement'
        },{
            url: url + 'alarmEvents',
            label: lang.alarmMessages,
            name: 'alarmEvents'
        },{
            url: url + 'dataGrid',
            label: lang.dataGrid,
            name: 'dataGrid'
        }];
    }
    return detailsNavList;
}

export function getPointsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let pointsNavList = [];
    if(isAdmin || permission["View"]){
        pointsNavList = [{
            url: url + 'tendency',
            label: lang.tendencyChart,
            name: 'tendency'
        },{
            url: url + 'controlChart',
            label: lang.controlChart,
            name: 'controlChart'
        },{
            url: url + 'histogram',
            label: lang.histogramChart,
            name: 'histogram'
        }];
    }
    return pointsNavList;
}

export function getSamplesSubNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let samplesNavList = [];
    if(isAdmin || permission["View"]){
        samplesNavList.push({
            url: url + 'sampleManagement',
            label: lang.sampleManagement,
            name: 'sampleManagement'
        });
        if(isAdmin || permission["SampleManagement"]){
            samplesNavList.push({
                url: url + 'recordSamples',
                label: lang.recordSamples,
                name: 'recordSamples'
            });
        }
        if(isAdmin || permission["SampleManagement"]){
            samplesNavList.push({
                url: url + 'leadSamples',
                label: lang.leadSamples,
                name: 'leadSamples'
            });
        }
    }
    return samplesNavList;
}

export function getCorrelationSubNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let correlationNavList = [];
    if(isAdmin || permission['View']){
        correlationNavList = [{
            url: url + 'correlationTrendChart',
            label: lang.correlationTrendChart,
            name: 'correlationTrendChart'
        },{
            url: url + 'correlationOrder',
            label: lang.correlationOrder,
            name: 'correlationOrder'
        },{
            url: isLite ? "" : url + 'correlationScatter',
            label: lang.correlationScatter,
            name: 'correlationScatter'
        },{
            url: isLite ? "" : url + 'correlationMatrix',
            label: lang.correlationMatrix,
            name: 'correlationMatrix'
        },{
            url: isLite ? "" : url + 'crossCorrelationParts',
            label: lang.crossCorrelationParts,
            name: 'crossCorrelationParts'
        }];
    }
    return correlationNavList;
}

export function getPartSettingSubNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let partSettingNavList = [];
    if(isAdmin || permission['View']){
        if(isAdmin || permission["AlarmSet"]){
            partSettingNavList.push({
                url: url + 'alarmSetting',
                label: lang.alarmSetting,
                name: 'alarmSetting'
            });
        }
        partSettingNavList.push({
            url: url + 'monitoringManagement',
            label: lang.monitoringManagement,
            name: 'monitoringManagement'
        });
        if(isAdmin || permission["PermissionSet"]){
            partSettingNavList.push({
                url: url + 'partPermissions',
                label: lang.permissionsManagement,
                name: 'partPermissions'
            });
        }
        partSettingNavList.push({
            url: url + 'partGroupInfo',
            label: lang.basicInfo,
            name: 'partGroupInfo'
        });
    }
    return partSettingNavList;
}

export function getPartsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const permission = getPartPermissionsByPartId(groups,partId);
    let partsNavList = [];
    if(isAdmin || permission['View']){
        partsNavList = [{
            id: 'pointChart',
            url: url + 'pointChart',
            name: lang.monitoringPointsChart
        },{
            id: 'skeleton',
            url: isLite ? "" : url + 'skeleton',
            name: lang.skeletonChart
        },{
            id: 'details',
            url: url + 'details',
            name: lang.details
        },{
            id: 'points',
            url:  url + 'points',
            name: lang.monitoring
        },{
            id: 'samples',
            url:  url + 'samples',
            name: lang.sample
        },{
            id: 'correlation',
            url:  url + 'correlation',
            name: lang.correlation
        },{
            id: 'partSetting',
            url:  url + 'partSetting',
            name: lang.setting
        }];
    }
    return partsNavList;
}

export function getPSProcessSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const psProcessNavList = [];
    if(isAdmin || permission){
        if(isAdmin || permission['IssueFeedback']){
            psProcessNavList.push({
                id: 'issueList',
                url:  url + 'issueList',
                name: lang.issueList
            });
        }
        if(isAdmin || permission['IssueQuery']){
            psProcessNavList.push({
                id: 'caseLibrary',
                url:  url + 'caseLibrary',
                name: lang.caseLibrary
            });
        }
        if(isAdmin || permission['IssueFeedback']){
            psProcessNavList.push({
                id: 'initiatingProcess',
                url: url + 'initiatingProcess',
                name: lang.initiateProcess
            });
        }
    }
    return psProcessNavList;
}

export function getIssueListSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const issueListNav = [];
    if(isAdmin || permission){
        if(isAdmin || permission['IssueFeedback']){
            issueListNav.push({
                name: 'aboutMeProcess',
                url: url + 'aboutMeProcess',
                label: lang.aboutMe
            });
        }
        if(isAdmin || permission['IssueFeedback']){
            issueListNav.push({
                name: 'myProcess',
                url:  url + 'myProcess',
                label: lang.myTask
            });
        }
        if(isAdmin || permission['IssueQuery']){
            issueListNav.push({
                name: 'allIssueProcess',
                url:  url + 'allIssueProcess',
                label: lang.allIssueProcess
            });
        }
        if(isAdmin || permission['IssueQuery']){
            issueListNav.push({
                name: 'canceledProcess',
                url:  url + 'canceledProcess',
                label: lang.canceledProcess
            });
        }
    }
    return issueListNav;
}

export function getPartPermissionsByPartId(groups,partId){
    let permissions = null;
    if(!groups || !groups.count() || !partId){
        return false;
    }
    function loopGroups(groups,partId) {
        groups.map(group => {
            const type = group.get('type'),id = group.get('id'),subGroups = group.get('subGroups');
            if (type == 'part' && id == partId) {
                permissions = group.get('permissions');
            }
            if(subGroups){
                loopGroups(subGroups,partId);
            }
        });
    }
    loopGroups(groups,partId);
    const newPermissions = {};
    if(permissions && permissions.length){
        permissions.forEach(permission => {
            newPermissions[permission.get('functionCode')] = permission.get('permission');
        });
    }
    return newPermissions;
}

export function getPartPermissions(groups){
    let permissionList = null;
    if(!groups || !groups.count()){
        return false;
    }
    function loopGroups(groups) {
        groups.map(group => {
            const type = group.get('type'),
                id = group.get('id'),
                permissions = group.get('permissions'),
                subGroups = group.get('subGroups');
            if (type == 'part'&& permissions && permissions.count()) {
                permissionList = permissions;
            }
            if(subGroups){
                loopGroups(subGroups);
            }
        });
    }
    loopGroups(groups);
    return permissionList;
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
    if(!type || !func || typeof func !== 'function'){
        throw new Error;
    }
    if(window.addEventListener){
        window.addEventListener(type, func);
    }else if(window.attachEvent){
        window.attachEvent("on" + type, func);
    }else{
        window["on" + type] = func;
    }
}

export function removeEventHandler(type, func) {
    if(!type || !func || typeof func !== 'function'){
        throw new Error;
    }
    if (window.removeEventListener){
        window.removeEventListener(type, func);
    } else if (window.detachEvent){
        window.detachEvent("on" + type, func);
    }else {
        delete window["on" + type];
    }
}

export const apiPath = "/api/v1";