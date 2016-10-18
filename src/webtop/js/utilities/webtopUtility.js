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

export function getFirstNav(data){
    if(!data){
        return [];
    }
    const {groups,shopId,lang} = data;
    const partsNav = getPartPermissions(groups);
    if(partsNav){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const detailsNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('QualificationRateReport_1') != -1){
            detailsNavList.push({
                url: url + 'qualificationRate',
                label: lang.percentageOfPassReport,
                name: 'qualificationRate'
            });
        }
        if(permissions.indexOf('SixSigmaDailyReport_1') != -1 || permissions.indexOf('SixSigmaWeeklyReport_1') != -1
            || permissions.indexOf('SixSigmaMonthlyReport_1') != -1){
            detailsNavList.push({
                url: url + 'sixSigmaChart',
                label: lang.sixSigmaPercentageOfPass,
                name: 'sixSigmaChart'
            });
        }
        if(permissions.indexOf('CpPpReport_1') != -1){
            detailsNavList.push({
                url: url + 'cpPp',
                label: lang.cpCpkReport,
                name: 'cpPp'
            });
        }
        if(permissions.indexOf('CIIReport_1') != -1){
            detailsNavList.push({
                url: url + 'cii',
                label: lang.ciiReport,
                name: 'cii'
            });
        }
        if(permissions.indexOf('ProductQualityReport_1') != -1){
            detailsNavList.push({
                url: url + 'productQuality',
                label: lang.productQualityReport,
                name: 'productQuality'
            });
        }
        if(permissions.indexOf('ParetoChart_1') != -1){
            detailsNavList.push({
                url: url + 'pareto',
                label: lang.paretoChart,
                name: 'pareto'
            });
        }
        if(permissions.indexOf('MemoManagement_1') != -1){
            detailsNavList.push({
                url: url + 'activityManagement/view',
                label: lang.activity,
                name: 'activityManagement'
            });
        }
        if(permissions.indexOf('MemoManagement_2') != -1 || permissions.indexOf('MemoManagement_3') != -1){
            detailsNavList.push({
                url: url + 'activityManagement',
                label: lang.activity,
                name: 'activityManagement'
            });
        }
        if(permissions.indexOf('ProductionAlarmQuery_1') != -1 || permissions.indexOf('ProcessAlarmQuery_1') != -1 ||
            permissions.indexOf('ProductionAlarmStatistics_1') != -1 || permissions.indexOf('ProcessAlarmStatistics_1') != -1){
            detailsNavList.push({
                url: url + 'alarmEvents',
                label: lang.alarmMessages,
                name: 'alarmEvents'
            });
        }
        if(permissions.indexOf('DataExporting_1') != -1){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const pointsNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('TendencyChart_1') != -1){
            pointsNavList.push({
                url: url + 'tendency',
                label: lang.tendencyChart,
                name: 'tendency'
            });
        }
        if(permissions.indexOf('ControlChart_1') != -1){
            pointsNavList.push({
                url: url + 'controlChart',
                label: lang.controlChart,
                name: 'controlChart'
            });
        }
        if(permissions.indexOf('HistogramChart_1') != -1){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const samplesNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('SampleManagement_1') != -1){
            samplesNavList.push({
                url: url + 'sampleManagement',
                label: lang.sampleManagement,
                name: 'sampleManagement'
            });
        }
        if(permissions.indexOf('SampleManagement_1') != -1){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const correlationNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationScatter',
                label: lang.correlationScatter,
                name: 'correlationScatter'
            });
        }
        if(permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationTrendChart',
                label: lang.correlationTrendChart,
                name: 'correlationTrendChart'
            });
        }
        if(permissions.indexOf('CorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'correlationMatrix',
                label: lang.correlationMatrix,
                name: 'correlationMatrix'
            });
        }
        if(permissions.indexOf('DualCorrelationChart_1') != -1){
            correlationNavList.push({
                url: url + 'crossCorrelationParts',
                label: lang.crossCorrelationParts,
                name: 'crossCorrelationParts'
            });
        }
        if(permissions.indexOf('CorrelationGrid_1') != -1){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const partSettingNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('PartPermissionManagement_1') != -1){
            partSettingNavList.push({
                url: url + 'partPermissions',
                label: lang.permissionsManagement,
                name: 'partPermissions'
            });
        }
        if(permissions.indexOf('ProductionAlarmRules_1') != -1 || permissions.indexOf('ProcessAlarmRules_1') != -1){
            partSettingNavList.push({
                url: url + 'alarmSetting',
                label: lang.alarmSetting,
                name: 'alarmSetting'
            });
        }
        if(permissions.indexOf('PointManagement_1') != -1){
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
    const {groups,partId,url,lang} = data;
    const permissions = getPartPermissionsByPartId(groups,partId);
    const partsNavList = [];
    if(permissions && permissions.length){
        if(permissions.indexOf('ProductMonitoring_1') != -1){
            partsNavList.push({
                id: 'pointChart',
                url: url + 'pointChart',
                name: lang.monitoringPointsChart
            });
        }
        const detailsSubNav = getDetailsSubNav(data);
        if(detailsSubNav && detailsSubNav.length){
            partsNavList.push({
                id: 'details',
                url: url + 'details',
                name: lang.details
            });
        }
        const pointsSubNav = getPointsSubNav(data);
        if(pointsSubNav && pointsSubNav.length){
            partsNavList.push({
                id: 'points',
                url:  url + 'points',
                name: lang.monitoring
            });
        }
        const samplesSubNav = getSamplesSubNav(data);
        if(samplesSubNav && samplesSubNav.length){
            partsNavList.push({
                id: 'samples',
                url:  url + 'samples',
                name: lang.sample
            });
        }
        const correlationSubNav = getCorrelationSubNav(data);
        if(correlationSubNav && correlationSubNav.length){
            partsNavList.push({
                id: 'correlation',
                url:  url + 'correlation',
                name: lang.correlation
            });
        }
        const partSettingSubNav = getPartSettingSubNav(data);
        if(partSettingSubNav && partSettingSubNav.length){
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