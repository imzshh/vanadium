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
exportModule(require('./errorActions'));
exportModule(require('./modelActions'));
exportModule(require('./groupActions'));
exportModule(require('./qualificationRateActions'));
exportModule(require('./regionFeaturesActions'));
exportModule(require('./tendencyMetricsActions'));
exportModule(require('./systemSettingActions'));
exportModule(require('./userManagementActions'));
exportModule(require('./departmentsActions'));

