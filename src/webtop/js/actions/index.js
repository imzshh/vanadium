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
exportModule(require('./departmentsActions'));
exportModule(require('./errorActions'));
exportModule(require('./groupActions'));
exportModule(require('./modelActions'));
exportModule(require('./paretoActions'));
exportModule(require('./qualificationRateActions'));
exportModule(require('./regionFeaturesActions'));
exportModule(require('./importingFeedsActions'));
exportModule(require('./systemSettingActions'));
exportModule(require('./tendencyMetricsActions'));
exportModule(require('./userManagementActions'));
exportModule(require('./userSettingActions'));

