export function getRolePermissionsTree(lang){
    return [
        {
            "resourceType": "motorFactory",
            "resourceName": lang.lblMotorFactory,
            "resourceId": 0,
            "subResourcePermissions": [
                {
                    "resourceType": "project",
                    "resourceName": lang.lblProject,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "model",
                    "resourceName": lang.lblModel,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "cycle",
                    "resourceName": lang.lblCycle,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "dimension",
                    "resourceName": lang.lblDimension,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "alarmRule",
                    "resourceName": lang.lblAlarmRule,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "reportGroup",
                    "resourceName": lang.lblReportGroup,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "report",
                    "resourceName": lang.lblReport,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    },{
                        label: lang.lblSetting,
                        value: "setting"
                    }]
                },
                {
                    "resourceType": "reportArchive",
                    "resourceName": lang.lblReportArchive,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblDownload,
                        value: "download"
                    },{
                        label: lang.lblApprove,
                        value: "approve"
                    }]
                }
            ]
        },
        {
            "resourceType": "supplier",
            "resourceName": lang.lblSupplier,
            "resourceId": 0,
            "subResourcePermissions": [
                {
                    "resourceType": "project",
                    "resourceName": lang.lblProject,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "model",
                    "resourceName": lang.lblModel,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "cycle",
                    "resourceName": lang.lblCycle,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "dimension",
                    "resourceName": lang.lblDimension,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "alarmRule",
                    "resourceName": lang.lblAlarmRule,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "reportGroup",
                    "resourceName": lang.lblReportGroup,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    }]
                },
                {
                    "resourceType": "report",
                    "resourceName": lang.lblReport,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblAdd,
                        value: "add"
                    },{
                        label: lang.lblModify,
                        value: "modify"
                    },{
                        label: lang.lblDelete,
                        value: "delete"
                    },{
                        label: lang.lblSetting,
                        value: "setting"
                    }]
                },
                {
                    "resourceType": "reportArchive",
                    "resourceName": lang.lblReportArchive,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    },{
                        label: lang.lblDownload,
                        value: "download"
                    },{
                        label: lang.lblApprove,
                        value: "approve"
                    }]
                }
            ]
        },
        {
            "resourceType": "system",
            "resourceName": lang.lblSystem,
            "resourceId": 0,
            "subResourcePermissions": [
                {
                    "resourceType": "user",
                    "resourceName": lang.lblUser,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "department",
                    "resourceName": lang.lblDepartment,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "plant",
                    "resourceName": lang.lblPlant,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "project",
                    "resourceName": lang.lblProject,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "role",
                    "resourceName": lang.lblRole,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "monitoringLevel",
                    "resourceName": lang.lblMonitoringLevel,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "issueType",
                    "resourceName": lang.lblIssueType,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "issueReason",
                    "resourceName": lang.lblIssueReason,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "shift",
                    "resourceName": lang.lblShift,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "statisticalSetting",
                    "resourceName": lang.lblStatisticalSetting,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "onlineUser",
                    "resourceName": lang.lblOnlineUser,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
                {
                    "resourceType": "operationLog",
                    "resourceName": lang.lblOperationLog,
                    "actions": [{
                        label: lang.lblView,
                        value: "view"
                    }]
                },
                {
                    "resourceType": "systemSetting",
                    "resourceName": lang.lblSystemSetting,
                    "actions": [{
                        label: lang.lblManage,
                        value: "manage"
                    }]
                },
            ]
        }
    ];
}