/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Button,Row,Col,message,Modal,Spin,Table} from 'antd';
import {listActivities,deleteActivity} from '../apis/activityApi';
import ActivityManagementForm from '../components/ActivityManagementForm';
import ComparisonOfActivityModal from '../components/ComparisonOfActivityModal';

const confirm = Modal.confirm;

class ActivityManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            comparisonVisible: false,
            activities: [],
            activity: {},
            activityFormVisible: false,
            formType: 'add',
            isLoadingFlag: false
        };
    }

    render(){
        let {lang,routes,appState,parts} = this.props;
        let {activities,activity,activityFormVisible,comparisonVisible,formType,isLoadingFlag} = this.state;
        if(isLoadingFlag){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        const {partId,regionId} = this.props.params;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {permission} = webtopUtility.getPartPermissionsByPartId(parts,partId);
        let hasEventManagement = false;
        if(isAdmin || (permission && permission['EventManagement'])){
            hasEventManagement = true;
        }
        let formTitle = lang.addActivity;
        if(activity.key){
            formTitle = lang.editActivity;
        }
        let activitiesTableData = [];
        activities.forEach(e => {
            activitiesTableData.push({
                "id" : e.id,
                "key" : e.key,
                "createdAt" : e.createdAt,
                "content" : e.detail.content,
                "nextSampleCode" : e.detail.nextSampleCode,
                "title" : e.title,
                "targets" : e.targets
            });
        });
        let columns = [{
            title: lang.time,
            dataIndex: 'createdAt',
            width: 200
        },{
            title: lang.title,
            dataIndex: 'title',
            width: 200
        },{
            title: lang.content,
            dataIndex: 'content',
            width: 300
        },{
            title: lang.nextSampleCode,
            dataIndex: 'nextSampleCode',
            width: 200
        }];
        const tableHeight = {
            height: 'calc(100vh - 240px)',
            minHeight: 300
        };
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(activitiesTableData && activitiesTableData.length){
            tableParams = {
                columns: columns,
                dataSource: activitiesTableData,
                bodyStyle: tableHeight,
                scroll: {x:true,y:tableHeight.height}
            };
        }
        return (
            <div>
                <div className="v-toolbar v-btn-list-padding">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)} disabled={!hasEventManagement}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)} disabled={!hasEventManagement}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)} disabled={!hasEventManagement}>{lang.delete}</Button>
                    <Button onClick={this.handleContrastClick.bind(this)}>{lang.contrast}</Button>

                    <ComparisonOfActivityModal partId={partId} regionId={regionId} activity={activity} visible={comparisonVisible}
                                               onIsShowModal={this.handleIsShowComparisonOfActivityModal.bind(this)}></ComparisonOfActivityModal>
                    <Modal maskClosable={false} title={formTitle} visible={activityFormVisible} footer={[]}
                           onCancel={this.handleCancelActivityFormModal.bind(this)}>
                        <div className='v-form-container-sm'>
                            <ActivityManagementForm activity={activity} formType={formType} partId={this.props.params.partId}
                                                    onShowModal={this.handleCancelModal.bind(this)}
                                                    onListActivity={this.handleListActivities.bind(this)}/>
                        </div>
                    </Modal>
                </div>
                <div style={{marginLeft: '8px'}}>
                    <Table size='middle' pagination={false} rowClassName={this.settingRowStyle.bind(this)} {...tableParams} onRowClick={this.handleSelected.bind(this)} bordered></Table>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let modelId = this.props.params.partId;
        this.handleListActivities(modelId);
        if(modelId){
            const {parts,getModelDetailRequest} = this.props;
            const model = parts.getById(modelId);
            const dimensions = model ? model.get('dimensions') : '';
            if (!dimensions) {
                getModelDetailRequest({modelId});
            }
        }
    }

    componentWillReceiveProps(nextProps){
        let oldModelId = this.props.params.partId;
        let newModelId = nextProps.params.partId;
        if(oldModelId != newModelId){
            const {parts} = nextProps;
            const model = parts.getById(newModelId);
            if(model){
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({modelId:newModelId});
                }
            }
            this.handleListActivities(newModelId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    settingRowStyle(value){
        const {activity} = this.state;
        let className = '';
        if(activity.key == value.key){
            className = 'v-table-tr';
        }
        return className;
    }

    handleContrastClick(){
        const {activity} = this.state;
        if(!activity || !activity.key){
            return;
        }
        this.setState({
            comparisonVisible: true
        });
    }

    handleIsShowComparisonOfActivityModal(visible){
        this.setState({
            comparisonVisible: visible
        });
    }

    handleCancelActivityFormModal(){
        this.setState({
            activityFormVisible: false
        });
    }

    handleCancelModal(visible){
        this.setState({
            activityFormVisible: visible
        });
    }

    handleAddClick(){
        this.setState({
            formType: 'add',
            activityFormVisible: true,
            activity: {}
        });
    }

    handleEditClick(){
        let {activity} = this.state;
        if(activity.key){
            this.setState({
                formType: 'edit',
                activityFormVisible: true
            });
        }
    }

    handleDeleteClick(){
        let {lang,setError} = this.props;
        let {activity} = this.state;
        if(activity.key){
            confirm({
                title: lang.confirmDeleteActivity,
                onOk: () => {
                    deleteActivity(activity.key).then(({response,body}) => {
                        message.success(lang.deletedSuccessfully);
                        if(this.isMountedFlag){
                            this.setState({
                                activity: {}
                            });
                        }
                    }).then(() => {
                        let modelId = this.props.params.partId;
                        this.handleListActivities(modelId);
                    }).catch(err => {
                        setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }

    handleSelected(data){
        const {activity} = this.state;
        let selectedKeys = data;
        if(activity.key == data.key){
            selectedKeys = {};
        }
        this.setState({
            activity: selectedKeys
        });
    }

    handleListActivities(modelId){
        if(modelId){
            this.setState({
                isLoadingFlag: true
            },() => {
                listActivities(modelId).then(({response,body}) => {
                    let activities = body.activities;
                    activities.forEach(item => {
                        item.key = item.id;
                        let createdAt = item.createdAt;
                        if(createdAt){
                            let dateTime = createdAt.split('T');
                            let time = dateTime[1].split('.');
                            item.createdAt = dateTime[0] + ' ' + time[0];
                        }
                    });
                    if(this.isMountedFlag){
                        this.setState({
                            activities: activities,
                            isLoadingFlag: false
                        });
                    }
                }).catch(err => {
                    if(this.isMountedFlag){
                        this.setState({
                            isLoadingFlag: false
                        });
                        this.props.setError(err);
                    }
                });
            });
        }
    }
}

ActivityManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ActivityManagementPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'regions',
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});