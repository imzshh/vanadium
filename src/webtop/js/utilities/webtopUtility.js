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
        if (account === 'admin') {
            isAdmin = true;
        }
    }
    return isAdmin;
}

export function getFirstNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,shopId,lang} = data;
    const isAdmin = isAdminUser(appState);
    const partsNav = getPartPermissions(groups);
    if(isAdmin || partsNav){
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
    }else{
        return [{
            id: 'summary',
            url: `/shops/${shopId}/summary`,
            name: lang.summaryCharts
        },{
            id: 'stations',
            url: `/shops/${shopId}/stations`,
            name: lang.fixture
        }];
    }
}

export function getDetailsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permissions = getPartPermissionsByPartId(groups,partId);
    const detailsNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(permissions.indexOf('QualificationRateReport_1') != -1 || isAdmin){
            detailsNavList.push({
                url: url + 'qualificationRate',
                label: lang.percentageOfPassReport,
                name: 'qualificationRate'
            });
        }
        if(isAdmin || permissions.indexOf('SixSigmaDailyReport_1') != -1 || permissions.indexOf('SixSigmaWeeklyReport_1') != -1
            || permissions.indexOf('SixSigmaMonthlyReport_1') != -1){
            detailsNavList.push({
                url: url + 'sixSigmaChart',
                label: lang.sixSigmaPercentageOfPass,
                name: 'sixSigmaChart'
            });
        }
        if(isAdmin || permissions.indexOf('CpPpReport_1') != -1){
            detailsNavList.push({
                url: url + 'cpPp',
                label: lang.cpCpkReport,
                name: 'cpPp'
            });
        }
        if(isAdmin || permissions.indexOf('CIIReport_1') != -1){
            detailsNavList.push({
                url: url + 'cii',
                label: lang.ciiReport,
                name: 'cii'
            });
        }
        if(isAdmin || permissions.indexOf('ProductQualityReport_1') != -1){
            detailsNavList.push({
                url: url + 'productQuality',
                label: lang.productQualityReport,
                name: 'productQuality'
            });
        }
        if(isAdmin || permissions.indexOf('ParetoChart_1') != -1){
            detailsNavList.push({
                url: url + 'pareto',
                label: lang.paretoChart,
                name: 'pareto'
            });
        }
        if(!isAdmin && permissions.indexOf('MemoManagement_1') != -1){
            detailsNavList.push({
                url: url + 'activityManagement/view',
                label: lang.activity,
                name: 'activityManagement'
            });
        }
        if(isAdmin || permissions.indexOf('MemoManagement_2') != -1 || permissions.indexOf('MemoManagement_3') != -1){
            detailsNavList.push({
                url: url + 'activityManagement',
                label: lang.activity,
                name: 'activityManagement'
            });
        }
        if(isAdmin || permissions.indexOf('ProductionAlarmQuery_1') != -1 || permissions.indexOf('ProcessAlarmQuery_1') != -1 ||
            permissions.indexOf('ProductionAlarmStatistics_1') != -1 || permissions.indexOf('ProcessAlarmStatistics_1') != -1){
            detailsNavList.push({
                url: url + 'alarmEvents',
                label: lang.alarmMessages,
                name: 'alarmEvents'
            });
        }
        if(isAdmin || permissions.indexOf('DataExporting_1') != -1){
            detailsNavList.push({
                url: url + 'dataGrid',
                label: lang.dataGrid,
                name: 'dataGrid'
            });
        }
    }
    return detailsNavList;
}

export function getPointsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permissions = getPartPermissionsByPartId(groups,partId);
    const pointsNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(isAdmin || permissions.indexOf('TendencyChart_1') != -1){
            pointsNavList.push({
                url: url + 'tendency',
                label: lang.tendencyChart,
                name: 'tendency'
            });
        }
        if(isAdmin || permissions.indexOf('ControlChart_1') != -1){
            pointsNavList.push({
                url: url + 'controlChart',
                label: lang.controlChart,
                name: 'controlChart'
            });
        }
        if(isAdmin || permissions.indexOf('HistogramChart_1') != -1){
            pointsNavList.push({
                url: url + 'histogram',
                label: lang.histogramChart,
                name: 'histogram'
            });
        }
    }
    return pointsNavList;
}

export function getSamplesSubNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permissions = getPartPermissionsByPartId(groups,partId);
    const samplesNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(isAdmin || permissions.indexOf('SampleManagement_1') != -1){
            samplesNavList.push({
                url: url + 'sampleManagement',
                label: lang.sampleManagement,
                name: 'sampleManagement'
            });
        }
        if(isAdmin || permissions.indexOf('SampleManagement_1') != -1){
            samplesNavList.push({
                url: url + 'recordSamples',
                label: lang.recordSamples,
                name: 'recordSamples'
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
    const permissions = getPartPermissionsByPartId(groups,partId);
    const correlationNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(isAdmin || permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationScatter',
                label: lang.correlationScatter,
                name: 'correlationScatter'
            });
        }
        if(isAdmin || permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationTrendChart',
                label: lang.correlationTrendChart,
                name: 'correlationTrendChart'
            });
        }
        if(isAdmin || permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationMatrix',
                label: lang.correlationMatrix,
                name: 'correlationMatrix'
            });
        }
        if(isAdmin || permissions.indexOf('DualCorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'crossCorrelationParts',
                label: lang.crossCorrelationParts,
                name: 'crossCorrelationParts'
            });
        }
        if(isAdmin || permissions.indexOf('CorrelationGrid_1') != -1){
            correlationNavList.push({
                url: url + 'correlationOrder',
                label: lang.correlationOrder,
                name: 'correlationOrder'
            });
        }
    }
    return correlationNavList;
}

export function getPartSettingSubNav(data){
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permissions = getPartPermissionsByPartId(groups,partId);
    const partSettingNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(isAdmin || permissions.indexOf('PartPermissionManagement_1') != -1){
            partSettingNavList.push({
                url: url + 'partPermissions',
                label: lang.permissionsManagement,
                name: 'partPermissions'
            });
        }
        if(isAdmin || permissions.indexOf('ProductionAlarmRules_1') != -1 || permissions.indexOf('ProcessAlarmRules_1') != -1){
            partSettingNavList.push({
                url: url + 'alarmSetting',
                label: lang.alarmSetting,
                name: 'alarmSetting'
            });
        }
        if(isAdmin || permissions.indexOf('PointManagement_1') != -1){
            partSettingNavList.push({
                url: url + 'monitoringManagement',
                label: lang.monitoringManagement,
                name: 'monitoringManagement'
            });
        }
    }
    return partSettingNavList;
}

export function getPartsSubNav(data) {
    if(!data){
        return [];
    }
    const {appState,groups,partId,url,lang} = data;
    const isAdmin = isAdminUser(appState);
    const permissions = getPartPermissionsByPartId(groups,partId);
    const partsNavList = [];
    if(isAdmin || permissions && permissions.length){
        if(isAdmin || permissions.indexOf('ProductMonitoring_1') != -1){
            partsNavList.push({
                id: 'pointChart',
                url: url + 'pointChart',
                name: lang.monitoringPointsChart
            });
        }
        if(isAdmin || permissions.indexOf('SkeletonChart_1') != -1){
            partsNavList.push({
                id: 'skeleton',
                url: url + 'skeleton',
                name: lang.skeletonChart
            });
        }
        const detailsSubNav = getDetailsSubNav(data);
        if(isAdmin || detailsSubNav && detailsSubNav.length){
            partsNavList.push({
                id: 'details',
                url: url + 'details',
                name: lang.details
            });
        }
        const pointsSubNav = getPointsSubNav(data);
        if(isAdmin || pointsSubNav && pointsSubNav.length){
            partsNavList.push({
                id: 'points',
                url:  url + 'points',
                name: lang.monitoring
            });
        }
        const samplesSubNav = getSamplesSubNav(data);
        if(isAdmin || samplesSubNav && samplesSubNav.length){
            partsNavList.push({
                key: 'samples',
                id: 'samples',
                url:  url + 'samples',
                name: lang.sample
            });
        }
        const correlationSubNav = getCorrelationSubNav(data);
        if(isAdmin || correlationSubNav && correlationSubNav.length){
            partsNavList.push({
                id: 'correlation',
                url:  url + 'correlation',
                name: lang.correlation
            });
        }
        const partSettingSubNav = getPartSettingSubNav(data);
        if(isAdmin || partSettingSubNav && partSettingSubNav.length){
            partsNavList.push({
                id: 'partSetting',
                url:  url + 'partSetting',
                name: lang.setting
            });
        }
    }
    return partsNavList;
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
    const newPermissions = [];
    if(permissions){
        permissions.forEach(permission => {
            newPermissions.push(`${permission.get('functionCode')}_${permission.get('permission')}`);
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