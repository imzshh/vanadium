export function getRolePermissionsTree(lang) {
    return [
        {
            resourceType: 'motorFactory',
            resourceName: lang.lblMotorFactory,
            resourceId: 0,
            subResourcePermissions: [
                {
                    resourceType: 'model',
                    resourceName: lang.lblModel,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'cycle',
                    resourceName: lang.lblCycle,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'event',
                    resourceName: lang.lblEvent,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'dimension',
                    resourceName: lang.lblDimension,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'alarmRule',
                    resourceName: lang.lblAlarmRule,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'reportGroup',
                    resourceName: lang.lblReportGroup,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'report',
                    resourceName: lang.lblReport,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                        {
                            label: lang.lblSetting,
                            value: 'setting',
                        },
                        {
                            label: lang.editMasterPage,
                            value: 'editMasterPage',
                        },
                    ],
                },
                {
                    resourceType: 'reportArchive',
                    resourceName: lang.lblReportArchive,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblApprove,
                            value: 'approve',
                        },
                    ],
                },
            ],
        },
        {
            resourceType: 'supplier',
            resourceName: lang.lblSupplier,
            resourceId: 0,
            subResourcePermissions: [
                {
                    resourceType: 'model',
                    resourceName: lang.lblModel,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'cycle',
                    resourceName: lang.lblCycle,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'event',
                    resourceName: lang.lblEvent,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'dimension',
                    resourceName: lang.lblDimension,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'alarmRule',
                    resourceName: lang.lblAlarmRule,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'reportGroup',
                    resourceName: lang.lblReportGroup,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                    ],
                },
                {
                    resourceType: 'report',
                    resourceName: lang.lblReport,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblAdd,
                            value: 'add',
                        },
                        {
                            label: lang.lblModify,
                            value: 'modify',
                        },
                        {
                            label: lang.lblDelete,
                            value: 'delete',
                        },
                        {
                            label: lang.lblSetting,
                            value: 'setting',
                        },
                        {
                            label: lang.editMasterPage,
                            value: 'editMasterPage',
                        },
                    ],
                },
                {
                    resourceType: 'reportArchive',
                    resourceName: lang.lblReportArchive,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                        {
                            label: lang.lblApprove,
                            value: 'approve',
                        },
                    ],
                },
            ],
        },
        {
            resourceType: 'system',
            resourceName: lang.lblSystem,
            resourceId: 0,
            subResourcePermissions: [
                {
                    resourceType: 'user',
                    resourceName: lang.lblUser,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'department',
                    resourceName: lang.lblDepartment,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'plant',
                    resourceName: lang.lblPlant,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'project',
                    resourceName: lang.lblProject,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'role',
                    resourceName: lang.lblRole,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'monitoringLevel',
                    resourceName: lang.lblMonitoringLevel,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'issueType',
                    resourceName: lang.lblIssueType,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'issueReason',
                    resourceName: lang.lblIssueReason,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'shift',
                    resourceName: lang.lblShift,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'statisticalSetting',
                    resourceName: lang.lblStatisticalSetting,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'onlineUser',
                    resourceName: lang.lblOnlineUser,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
                {
                    resourceType: 'operationLog',
                    resourceName: lang.lblOperationLog,
                    actions: [
                        {
                            label: lang.lblView,
                            value: 'view',
                        },
                    ],
                },
                {
                    resourceType: 'systemSetting',
                    resourceName: lang.lblSystemSetting,
                    actions: [
                        {
                            label: lang.lblManage,
                            value: 'manage',
                        },
                    ],
                },
            ],
        },
    ];
}

export const RolePermissions = [
    {
        resourceType: 'motorFactory',
        resourceId: 0,
        subResourcePermissions: [
            {
                resourceType: 'project',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'model',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'cycle',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'event',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'dimension',
                actions: ['view', 'manage'],
            },
            {
                resourceType: 'alarmRule',
                actions: ['manage'],
            },
            {
                resourceType: 'reportGroup',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'report',
                actions: ['view', 'add', 'modify', 'delete', 'setting', 'editMasterPage'],
            },
            {
                resourceType: 'reportArchive',
                actions: ['view', 'download', 'approve'],
            },
        ],
    },
    {
        resourceType: 'supplier',
        resourceId: 0,
        subResourcePermissions: [
            {
                resourceType: 'project',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'model',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'cycle',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'event',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'dimension',
                actions: ['view', 'manage'],
            },
            {
                resourceType: 'alarmRule',
                actions: ['manage'],
            },
            {
                resourceType: 'reportGroup',
                actions: ['view', 'add', 'modify', 'delete'],
            },
            {
                resourceType: 'report',
                actions: ['view', 'add', 'modify', 'delete', 'setting', 'editMasterPage'],
            },
            {
                resourceType: 'reportArchive',
                actions: ['view', 'download', 'approve'],
            },
        ],
    },
    {
        resourceType: 'system',
        resourceId: 0,
        subResourcePermissions: [
            {
                resourceType: 'user',
                actions: ['manage'],
            },
            {
                resourceType: 'department',
                actions: ['manage'],
            },
            {
                resourceType: 'plant',
                actions: ['manage'],
            },
            {
                resourceType: 'project',
                actions: ['manage'],
            },
            {
                resourceType: 'role',
                actions: ['manage'],
            },
            {
                resourceType: 'monitoringLevel',
                actions: ['manage'],
            },
            {
                resourceType: 'issueType',
                actions: ['manage'],
            },
            {
                resourceType: 'issueReason',
                actions: ['manage'],
            },
            {
                resourceType: 'shift',
                actions: ['manage'],
            },
            {
                resourceType: 'statisticalSetting',
                actions: ['manage'],
            },
            {
                resourceType: 'onlineUser',
                actions: ['manage'],
            },
            {
                resourceType: 'operationLog',
                actions: ['view'],
            },
            {
                resourceType: 'systemSetting',
                actions: ['manage'],
            },
        ],
    },
];
