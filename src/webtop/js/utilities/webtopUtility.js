import Cookies from 'cookies-js';
import _ from 'lodash';
import { debug } from 'util';

const COOKIES_KEY_ACCESS_TOKEN = 'v_access_token';

export function getAccessToken() {
    return Cookies.get(COOKIES_KEY_ACCESS_TOKEN);
}

export function setAccessToken(accessToken, expiresInDays) {
    Cookies.set(COOKIES_KEY_ACCESS_TOKEN, accessToken, {
        expires: (expiresInDays || 0) * 24 * 3600,
        path: '/',
    });
}

export function clearAccessToken() {
    Cookies.expire(COOKIES_KEY_ACCESS_TOKEN);
}

export function getGreenColor() {
    return '#00ff00';
}

export function getYellowColor() {
    return '#ffff00';
}

export function getRedColor() {
    return '#ff0000';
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

export function getBlueColor() {
    return '#0000ff';
}

export function getPurpleColor() {
    return 'purple';
}

export function getBrownColor() {
    return '#330033';
}

export function isAdminUser(appState) {
    let isAdmin = false;
    if (appState && appState.currentUser) {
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
    if (appState && appState.license) {
        isLite = appState.license.isLite;
    }
    return isLite;
}

export function getSystemPermissions(appState) {
    let permissionObj = {};
    if (appState && appState.currentUser) {
        const systemPermissions = appState.currentUser.systemPermissions;
        if (systemPermissions && systemPermissions.length) {
            systemPermissions.forEach((item) => {
                permissionObj[item.functionCode] = item.permission;
            });
        }
    }
    return permissionObj;
}

export function getFirstNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, lang } = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const partsNav = getPartPermissions(parts);
    const sysPermission = getSystemPermissions(appState);
    const firstNav = [];
    if (isAdmin || sysPermission['PartSummaryReport']) {
        // firstNav.push({
        //     id: 'summary',
        //     url: isLite ? "" : `/summary`,
        //     name: lang.summaryCharts
        // });
    }
    firstNav.push({
        id: 'parts',
        url: `/parts`,
        name: lang.partNav,
    });
    if (isAdmin || sysPermission['DeviceMonitoring']) {
        firstNav.push({
            id: 'stations',
            url: isLite ? '' : `/stations`,
            name: lang.frock,
        });
    }
    if (isAdmin || sysPermission['IssueFeedback']) {
        firstNav.push({
            id: 'PSProcess',
            url: isLite ? '' : `/PSProcess/issues`,
            name: lang.psProcess,
        });
    }
    if (isAdmin || sysPermission['DeviceMonitoring']) {
        firstNav.push({
            id: 'projects',
        });
    }
    // if(isAdmin || sysPermission['TemplateManagement']){
    //     firstNav.push({
    //         id: 'reports',
    //         url: isLite ? "" : `/reports`,
    //         name: lang.reportNav
    //     });
    // }
    return firstNav;
}

export function getOrganizationManagementNav(data) {
    if (!data) {
        return [];
    }
    const { appState, lang } = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const organizationManagementNavList = [];
    if (isAdmin || permission) {
        if (hasRightToPerformSystemAction(appState, 'user', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/users',
                name: lang.userManagement,
                id: 'users',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'department', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/departments',
                name: lang.departmentManagement,
                id: 'departments',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'role', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/roles',
                name: lang.roleManagement,
                id: 'roles',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'plant', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/plants',
                name: lang.plantManagement,
                id: 'plants',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'plant', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/plantUsers',
                name: lang.plantUsers,
                id: 'plantUsers',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'project', 'manage')) {
            organizationManagementNavList.push({
                url: '/admin/projects',
                name: lang.projectManagement,
                id: 'projects',
            });
        }
    }
    return organizationManagementNavList;
}

export function getSystemManagementNav(data) {
    if (!data) {
        return [];
    }
    const { appState, lang } = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const permission = getSystemPermissions(appState);
    const systemManagementNavList = [];
    if (isAdmin || permission) {
        if (hasRightToPerformSystemAction(appState, 'monitoringLevel', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/monitoringLevels',
                name: lang.menuItemMonitoringLevelManagement,
                id: 'monitoringLevels',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'ouputTargetManagment', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/ouputTargetManagment',
                name: lang.ouputTargetManagment,
                id: 'ouputTargetManagment',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'ouputTaskManagment', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/ouputTaskManagment',
                name: lang.ouputTaskManagment,
                id: 'ouputTaskManagment',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'issueType', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/issueTypes',
                name: lang.issueTypeManagement,
                id: 'issueTypes',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'issueReason', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/issueReasons',
                name: lang.issueReasonManagement,
                id: 'issueReasons',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'shift', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/shiftSettings',
                name: lang.shiftManagement,
                id: 'shiftSettings',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'statisticalSetting', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/statisticalSettings',
                name: lang.menuItemStatisticalSettings,
                id: 'statisticalSettings',
            });
        }
        if (hasRightToPerformSystemAction(appState, 'onlineUser', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/onlineUsers',
                name: lang.onlineUsersManagement,
                id: 'onlineUsers',
            });
        }

        if (hasRightToPerformSystemAction(appState, 'operationLog', 'view')) {
            systemManagementNavList.push({
                url: '/admin/operationLogs',
                name: lang.operationLog,
                id: 'operationLogs',
            });
        }

        if (hasRightToPerformSystemAction(appState, 'systemSetting', 'manage')) {
            systemManagementNavList.push({
                url: '/admin/systemSettings',
                name: lang.systemSet,
                id: 'systemSettings',
            });
        }
    }
    return systemManagementNavList;
}

export function getDetailsSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, plants, parts, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const part = partId && parts && parts.getById(partId);
    let detailsNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'model', 'view')) {
        detailsNavList = [
            {
                url: url + 'qualificationRate',
                name: lang.percentageOfPassReport,
                id: 'qualificationRate',
            },
            {
                url: url + 'sixSigmaChart',
                name: lang.sixSigmaPercentageOfPass,
                id: 'sixSigmaChart',
            },
            {
                url: url + 'cpPp',
                name: lang.cpCpkReport,
                id: 'cpPp',
            },
            {
                url: url + 'cii',
                name: lang.ciiReport,
                id: 'cii',
            },
            {
                url: url + 'productQuality',
                name: lang.productQualityReport,
                id: 'productQuality',
            },
            {
                url: url + 'pareto',
                name: lang.paretoChart,
                id: 'pareto',
            },
            {
                url: url + 'activityManagement',
                name: lang.activityNav,
                id: 'activityManagement',
            },
            {
                url: url + 'alarmEvents',
                name: lang.alarmMessages,
                id: 'alarmEvents',
            },
            {
                url: url + 'dataGrid',
                name: lang.dataGrid,
                id: 'dataGrid',
            },
        ];
    }
    return detailsNavList;
}

export function getPointsSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, plants, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const part = partId && parts && parts.getById(partId);
    let pointsNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'model', 'view')) {
        pointsNavList = [
            {
                url: url + 'tendency',
                name: lang.tendencyChart,
                id: 'tendency',
            },
            {
                url: url + 'controlChart',
                name: lang.controlChart,
                id: 'controlChart',
            },
            {
                url: url + 'histogram',
                name: lang.histogramChart,
                id: 'histogram',
            },
        ];
    }
    return pointsNavList;
}

export function getSamplesSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, plants, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const part = partId && parts && parts.getById(partId);
    let samplesNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'view')) {
        samplesNavList.push({
            url: url + 'sampleManagement',
            name: lang.sampleManagement,
            id: 'sampleManagement',
        });
        if (hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'add')) {
            samplesNavList.push({
                url: url + 'recordSamples',
                name: lang.recordSamples,
                id: 'recordSamples',
            });
        }
        if (hasRightToPerformPlantAction(appState, plants, part, 'cycle', 'add')) {
            samplesNavList.push({
                url: url + 'import',
                name: lang.importSamples,
                id: 'import',
            });
        }
    }
    return samplesNavList;
}

export function getCorrelationSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, plants, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const part = partId && parts && parts.getById(partId);
    let correlationNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'model', 'view')) {
        correlationNavList = [
            {
                url: url + 'correlationTrendChart',
                name: lang.correlationTrendChart,
                id: 'correlationTrendChart',
            },
            {
                url: url + 'correlationOrder',
                name: lang.correlationOrder,
                id: 'correlationOrder',
            },
            {
                url: isLite ? '' : url + 'correlationScatter',
                name: lang.correlationScatter,
                id: 'correlationScatter',
            },
            {
                url: isLite ? '' : url + 'correlationMatrix',
                name: lang.correlationMatrix,
                id: 'correlationMatrix',
            },
            {
                url: isLite ? '' : url + 'crossCorrelationParts',
                name: lang.crossCorrelationParts,
                id: 'crossCorrelationParts',
            },
        ];
    }
    return correlationNavList;
}

export function getPartSettingSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, plants, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const part = partId && parts && parts.getById(partId);
    let partSettingNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'model', 'modify')) {
        partSettingNavList.push({
            url: url + 'partGroupInfo',
            name: lang.basicInfo,
            id: 'partGroupInfo',
        });
    }

    if (hasRightToPerformPlantAction(appState, plants, part, 'alarmRule', 'manage')) {
        partSettingNavList.push({
            url: url + 'alarmSetting',
            name: lang.alarmSetting,
            id: 'alarmSetting',
        });
    }

    if (hasRightToPerformPlantAction(appState, plants, part, 'dimension', 'manage')) {
        partSettingNavList.push({
            url: url + 'monitoringManagement',
            name: lang.monitoringManagement,
            id: 'monitoringManagement',
        });
    }

    // if(isAdmin || permission["PermissionSet"]){
    //     partSettingNavList.push({
    //         url: url + 'partPermissions',
    //         name: lang.permissionsManagement,
    //         id: 'partPermissions'
    //     });
    // }
    return partSettingNavList;
}

export function getPartsSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, parts, plants, partId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const part = partId && parts && parts.getById(partId);
    let partsNavList = [];
    if (hasRightToPerformPlantAction(appState, plants, part, 'report', 'view')) {
        partsNavList.push({
            id: 'reports',
            url: isLite ? '' : url + 'reports',
            name: lang.reportNav,
        });
    }
    if (hasRightToPerformPlantAction(appState, plants, part, 'model', 'view')) {
        partsNavList.push({
            id: 'details',
            url: url + 'details',
            name: lang.details,
        });
        partsNavList.push({
            id: 'points',
            url: url + 'points',
            name: lang.monitoringNav,
        });
        partsNavList.push({
            id: 'samples',
            url: url + 'samples',
            name: lang.sampleNav,
        });
        partsNavList.push({
            id: 'correlation',
            url: url + 'correlation',
            name: lang.correlationNav,
        });
        partsNavList.push({
            id: 'partSetting',
            url: url + 'partSetting',
            name: lang.setting,
        });
    }
    return partsNavList;
}

export function getProjectsSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, plants, projects, projectId, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const isLite = isLiteApp(appState);
    const project = projectId && projects && projects.getById(projectId);
    let projectsNavList = [];
    if (isAdmin || hasRightToPerformPlantAction(appState, plants, project, 'reportGroup', 'view')) {
        projectsNavList = [
            {
                id: 'reports',
                url: isLite ? '' : url + 'reports',
                name: lang.reportNav,
            },
        ];
    }
    return projectsNavList;
}

export function getPSProcessSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const psProcessNavList = [];
    if (isAdmin || permission) {
        if (isAdmin || permission['IssueFeedback']) {
            psProcessNavList.push({
                id: 'issues',
                url: url + 'issues',
                name: lang.issueList,
            });
        }
        if (isAdmin || permission['IssueQuery']) {
            psProcessNavList.push({
                id: 'caseLibrary',
                url: url + 'caseLibrary',
                name: lang.caseLibrary,
            });
        }
        if (isAdmin || permission['IssueFeedback']) {
            psProcessNavList.push({
                id: 'initiatingProcess',
                url: url + 'initiatingProcess',
                name: lang.newIssue,
            });
        }
    }
    return psProcessNavList;
}

export function getIssueListSubNav(data) {
    if (!data) {
        return [];
    }
    const { appState, url, lang } = data;
    const isAdmin = isAdminUser(appState);
    const permission = getSystemPermissions(appState);
    const issueListNav = [];
    if (isAdmin || permission) {
        if (isAdmin || permission['IssueFeedback']) {
            issueListNav.push({
                id: 'my-pending',
                url: url + 'my-pending',
                name: lang.issueGroupMyPending,
            });
        }
        if (isAdmin || permission['IssueFeedback']) {
            issueListNav.push({
                id: 'my-participated',
                url: url + 'my-participated',
                name: lang.issueGroupMyParticipated,
            });
        }
        if (isAdmin || permission['IssueQuery']) {
            issueListNav.push({
                id: 'open',
                url: url + 'open',
                name: lang.issueGroupAllOpen,
            });
        }
        if (isAdmin || permission['IssueFeedback']) {
            issueListNav.push({
                id: 'draft',
                url: url + 'draft',
                name: lang.issueGroupDraft,
            });
        }
        if (isAdmin || permission['IssueQuery']) {
            issueListNav.push({
                id: 'canceled',
                url: url + 'canceled',
                name: lang.issueGroupCanceled,
            });
        }
    }
    return issueListNav;
}

export function hasRightToAccessMotorFactory(appState) {
    if (isAdminUser(appState)) {
        return true;
    }

    if (!appState.currentUser) {
        return false;
    }
    var accessRights = appState.currentUser.accessRights;
    var plantCategory = 'motorFactory';
    var accessRight = _.find(accessRights, (item) => item.type.toLowerCase() === plantCategory.toLowerCase());
    if (!accessRight) {
        return false;
    }

    return true;
}

export function hasRightToAccessSupplierFactory(appState) {
    if (isAdminUser(appState)) {
        return true;
    }

    if (!appState.currentUser) {
        return false;
    }
    var accessRights = appState.currentUser.accessRights;
    var plantCategory = 'supplier';
    var accessRight = _.find(accessRights, (item) => item.type.toLowerCase() === plantCategory.toLowerCase());
    if (!accessRight) {
        return false;
    }

    return true;
}

export function hasRightToPerformPlantAction(appState, plants, part, resourceType, action) {
    if (isAdminUser(appState)) {
        return true;
    }

    if (!appState.currentUser) {
        return false;
    }

    if (!part) {
        return false;
    }

    var plantIdOfPart = part.get('plantId');
    // 用户只能编辑自己所在工厂的报告
    if ((resourceType == 'report' && (action == 'modify' || action == 'delete')) || (resourceType == 'cycle' && (action == 'modify' || action == 'delete'))) {
        var plantOfUser = _.find(appState.currentUser.plants, (item) => item.id == plantIdOfPart);
        if (!plantOfUser) {
            return false;
        }
    }

    var accessRights = appState.currentUser.accessRights;
    var plantOfPart = plants.getById(plantIdOfPart);
    if (!plantOfPart) {
        return false;
    }
    var plantCategory = plantOfPart.get('category');
    if (!plantCategory) {
        plantCategory = 'motorFactory';
    }

    var accessRight = _.find(accessRights, (item) => item.type.toLowerCase() === plantCategory.toLowerCase());
    if (!accessRight) {
        return false;
    }

    var subResourcePermission = _.find(accessRight.subResourcePermissions, (item) => item.type.toLowerCase() === resourceType.toLowerCase());
    if (!subResourcePermission) {
        return false;
    }

    return _.indexOf(subResourcePermission.actions, action) !== -1;
}

export function hasRightToPerformSystemAction(appState, resourceType, action) {
    if (isAdminUser(appState)) {
        return true;
    }

    if (!appState.currentUser) {
        return false;
    }

    var accessRights = appState.currentUser.accessRights;

    var accessRight = _.find(accessRights, (item) => item.type.toLowerCase() === 'system');
    if (!accessRight) {
        return false;
    }

    var subResourcePermission = _.find(accessRight.subResourcePermissions, (item) => item.type.toLowerCase() === resourceType.toLowerCase());
    if (!subResourcePermission) {
        return false;
    }

    return _.indexOf(subResourcePermission.actions, action) !== -1;
}

export function getPartPermissions(parts) {
    let permissionList = null;
    if (!parts) {
        return false;
    }
    function loopGroups(parts) {
        parts.map((part) => {
            const permissions = part.get('permissions');
            if (permissions && permissions.count()) {
                permissionList = permissions;
            }
        });
    }
    loopGroups(parts);
    return permissionList;
}

export function getPartPermissionsByPart(part) {
    let permissionsObj = null;
    if (part) {
        const permissions = part.get('permissions');
        if (permissions && permissions.count()) {
            permissionsObj = {};
            permissions.forEach((permission) => {
                permissionsObj[permission.get('functionCode')] = permission.get('permission');
            });
        }
    }
    return permissionsObj;
}

export function canAccessPart(part) {
    if (!part) {
        return false;
    }
    return part.get('permissions') && part.get('permissions').count();
}

export function hasPartPermission(appState, part) {
    if (!appState) {
        return false;
    }
    const isAdmin = isAdminUser(appState);
    const isPartPermission = canAccessPart(part);
    if (!isAdmin) {
        return part && isPartPermission;
    }
    return isAdmin;
}

export function hasRelatedPermission(appState) {
    if (!appState) {
        return false;
    }
    const isAdmin = isAdminUser(appState);
    const sysPermission = getSystemPermissions(appState);
    return isAdmin || sysPermission['DeviceMonitoring'] === 1;
}

export function hasPermissionOfEventManagement(appState, plants, part) {
    return hasRightToPerformPlantAction(appState, plants, part, 'event', 'view');
}

export function hasPermissionOfDimensionManagement(appState, plants, part) {
    return hasRightToPerformPlantAction(appState, plants, part, 'dimension', 'manage');
}

export function hasPermissionOfTemplateManagement(appState, plants, part) {
    return hasRightToPerformPlantAction(appState, plants, part, 'report', 'add');
}

export function hasPermission(appState, part, type) {
    if (!appState && !type) {
        return false;
    }
    const isAdmin = isAdminUser(appState);
    if (!isAdmin) {
        return permission && permission[type];
    }
    return isAdmin;
}

export function setLocalStorageItem(key, value) {
    localStorage.setItem(key, value);
}

export function getLocalStorageItem(key, value) {
    if (value) {
        return localStorage.getItem(key, value);
    } else {
        return localStorage.getItem(key);
    }
}

export function removeLocalStorageItem(key) {
    localStorage.removeItem(key);
}

export function clearLocalStorage() {
    localStorage.clear();
}

export function jsonParse(value) {
    try {
        value = JSON.parse(value);
    } catch (err) {
        console.error(err);
        value = null;
    } finally {
        return value;
    }
}

function unsafeEvalJSON(value) {
    return eval('(' + value + ')');
}

export function parseJSV(value) {
    return unsafeEvalJSON(value);
}

export function addEventHandler(type, func, $dom) {
    if (!type || !func || typeof func !== 'function') {
        throw new Error();
    }
    $dom = $dom || window;
    if ($dom.addEventListener) {
        $dom.addEventListener(type, func, false);
    } else if ($dom.attachEvent) {
        $dom.attachEvent('on' + type, func);
    } else {
        $dom['on' + type] = func;
    }
}

export function removeEventHandler(type, func, $dom) {
    if (!type || !func || typeof func !== 'function') {
        throw new Error();
    }
    $dom = $dom || window;
    if ($dom.removeEventListener) {
        $dom.removeEventListener(type, func, false);
    } else if ($dom.detachEvent) {
        $dom.detachEvent('on' + type, func);
    } else {
        delete $dom['on' + type];
    }
}

export function openDownloadURL(url) {
    location.href = url;
}

export const apiPath = '/api/v1';
