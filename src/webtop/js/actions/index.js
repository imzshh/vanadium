//export * from './externalAccountActions';
//export * from './errorMessageActions';

function exportModule(module) {
    Object.keys(module).forEach(function (key) {
        exports[key] = module[key];
    });
}

exportModule(require('./accountActions'));
exportModule(require('./applicationActions'));
exportModule(require('./cpPpReportActions'));
exportModule(require('./devicesActions'));
exportModule(require('./errorActions'));
exportModule(require('./modelActions'));
exportModule(require('./monitoringManagementActions'));
exportModule(require('./paretoActions'));
exportModule(require('./groupActions'));
exportModule(require('./modelActions'));
exportModule(require('./qualificationRateActions'));
exportModule(require('./regionFeaturesActions'));
exportModule(require('./regionsManagementActions'));
exportModule(require('./systemSettingActions'));
exportModule(require('./userSettingActions'));
exportModule(require('./tendencyMetricsActions'));
exportModule(require('./userManagementActions'));
exportModule(require('./departmentsActions'));

