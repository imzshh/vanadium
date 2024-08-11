/**
 * Created by benyue.liu on 2016/4/28.
 */
export let permissionsTree = [
    {
        key: 'PartSummaryReport',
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
                key: 'DeviceMonitoring',
            },
        ],
        key: 'DeviceView',
    },
    {
        children: [
            {
                key: 'DeviceReport',
            },
        ],
        key: 'TemplateManagement',
    },
    {
        children: [
            {
                key: 'IssueFeedback',
            },
            {
                key: 'IssueQuery',
            },
            {
                key: 'QualityTool',
            },
        ],
        key: 'ContinuousImprovement',
    },
    {
        children: [
            {
                key: 'ImportingFeeds',
            },
            {
                key: 'MonitoringLevelManagement',
            },
            {
                key: 'StatisticalSettings',
            },
        ],
        key: 'DataCollecting',
    },
    {
        children: [
            {
                key: 'UserManagement',
            },
            {
                key: 'DepartmentManagement',
            },
            {
                key: 'OnlineUserManagement',
            },
            {
                key: 'SystemConfiguration',
            },
        ],
        key: 'SystemManagement',
    },
];
