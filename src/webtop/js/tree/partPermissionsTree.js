/**
 * Created by benyue.liu on 2016/10/11.
 */
export let partPermissionsTree = [
    {
        children: [
            {
                key: 'PartSummary',
            },
        ],
        key: 'ProductionMonitoring',
    },
    {
        children: [
            {
                key: 'ProductMonitoring',
            },
        ],
        key: 'TemplateReports',
    },
    {
        children: [
            {
                key: 'TendencyChart',
            },
            {
                key: 'CorrelationChart',
            },
            {
                key: 'DualCorrelationChart',
            },
            {
                key: 'CorrelationGrid',
            },
            {
                key: 'ParetoChart',
            },
            {
                key: 'HistogramChart',
            },
            {
                key: 'ControlChart',
            },
            {
                key: 'SkeletonChart',
            },
        ],
        key: 'DataChart',
    },
    {
        children: [
            {
                key: 'ProductQualityReport',
            },
            {
                key: 'CpPpReport',
            },
            {
                key: 'CIIReport',
            },
            {
                key: 'SixSigmaDailyReport',
            },
            {
                key: 'SixSigmaWeeklyReport',
            },
            {
                key: 'SixSigmaMonthlyReport',
            },
            {
                key: 'QualificationRateReport',
            },
        ],
        key: 'DataReport',
    },
    {
        children: [
            {
                key: 'ProductionAlarmQuery',
            },
            {
                key: 'ProductionAlarmStatistics',
            },
            {
                key: 'ProcessAlarmQuery',
            },
            {
                key: 'ProcessAlarmStatistics',
            },
        ],
        key: 'AlarmView',
    },
    {
        children: [
            {
                key: 'ProductionAlarmRules',
            },
            {
                key: 'ProcessAlarmRules',
            },
        ],
        key: 'AlarmManagement',
    },
    {
        children: [
            {
                children: [
                    {
                        key: 'View',
                    },
                    {
                        key: 'Edit',
                    },
                ],
                key: 'MemoManagement',
            },
        ],
        key: 'EventView',
    },
    {
        children: [
            {
                key: 'ProductReport',
            },
        ],
        key: 'TemplateManagement',
    },
    {
        children: [
            {
                key: 'SystemEstimate',
            },
        ],
        key: 'DocumentManagement',
    },
    {
        children: [
            {
                key: 'PointManagement',
            },
            {
                key: 'SampleManagement',
            },
            {
                key: 'DataExporting',
            },
        ],
        key: 'DataCollecting',
    },
    {
        children: [
            {
                key: 'PartPermissionManagement',
            },
        ],
        key: 'SystemManagement',
    },
];
