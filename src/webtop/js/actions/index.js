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
exportModule(require('./devicesActions'));
exportModule(require('./errorActions'));
exportModule(require('./fixtureActions'));
exportModule(require('./groupActions'));
exportModule(require('./importingFeedsActions'));
exportModule(require('./modelActions'));
exportModule(require('./monitoringManagementActions'));
exportModule(require('./qualificationRateActions'));
exportModule(require('./regionFeaturesActions'));
exportModule(require('./regionsManagementActions'));
exportModule(require('./reportActions'));
exportModule(require('./systemSettingActions'));
exportModule(require('./sampleActions'));
exportModule(require('./tendencyMetricsActions'));
exportModule(require('./userManagementActions'));
exportModule(require('./userSettingActions'));

