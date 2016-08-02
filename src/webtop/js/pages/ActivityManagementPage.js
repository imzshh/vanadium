/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Modal,Table} from 'antd';
import {listActivities,deleteActivity} from '../apis/activityManagementApi';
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
            tableHeight: null
        };
    }

    render(){
        let {lang} = this.props;
        let {activities,activity,activityFormVisible,comparisonVisible,tableHeight,formType} = this.state;
        let height = 500;
        if(tableHeight) {
            height = tableHeight;
        }
        if(!activities){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        const {partId,regionId} = this.props.params;
        let formTitle = lang.addActivity;
        if(activity.key){
            formTitle = lang.editActivity;
        }
        let columns = [{
            title: lang.time,
            dataIndex: 'createdAt',
            width: 100
        },{
            title: lang.title,
            dataIndex: 'title',
            width: 100
        },{
            title: lang.content,
            dataIndex: 'content',
            width: 100
        },{
            title: lang.nextSampleCode,
            dataIndex: 'nextSampleCode',
            width: 100
        }];

        return (
            <div className="v-chart-container" ref='container'>
                <div className="v-toolbar v-toolbar-left-top">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handleContrastClick.bind(this)}>{lang.contrast}</Button>

                    <ComparisonOfActivityModal partId={partId} regionId={regionId} activity={activity} visible={comparisonVisible} onIsShowModal={this.handleIsShowComparisonOfActivityModal.bind(this)}></ComparisonOfActivityModal>
                    <Modal title={formTitle} visible={activityFormVisible} footer={[]}
                           onCancel={this.handleCancelActivityFormModal.bind(this)}>
                        <div className='v-form-container-sm'>
                            <ActivityManagementForm activity={activity} formType={formType} partId={this.props.params.partId} onDisplay={this.handleCancelModal.bind(this)}
                                                    onListActivity={this.handleListActivities.bind(this)}/>
                        </div>
                    </Modal>
                </div>
                <Table size='small' pagination={false} rowClassName={this.settingRowStyle.bind(this)} columns={columns} dataSource={activities} bodyStyle={{height:height}}
                       onRowClick={this.handleSelected.bind(this)} useFixedHeader bordered></Table>
            </div>
        )
    }

    componentWillMount(){
        let modelId = this.props.params.partId;
        this.handleListActivities(modelId);
        this.props.getModelDetailRequest({modelId});

    }

    componentDidMount(){
        let myDiv = ReactDOM.findDOMNode(this.refs.container);
        let divHeight = myDiv.offsetHeight;
        this.setState({
            tableHeight: divHeight - 50
        });
    }

    componentWillReceiveProps(nextProps){
        let myDiv = ReactDOM.findDOMNode(this.refs.content);
        const {tableHeight} = this.state;
        if(myDiv){
            let countFlag = 1;
            window.addEventListener('resize', () => {
                if(tableHeight != myDiv.offsetHeight && countFlag == 1) {
                    this.setState({
                        tableHeight: myDiv.offsetHeight - 50
                    });
                }
            });
        }
        let oldModelId = this.props.params.partId;
        let newModelId = nextProps.params.partId;
        if(oldModelId != newModelId){
            this.handleListActivities(newModelId);
            this.props.getModelDetailRequest({modelId:newModelId});
        }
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
                        this.setState({
                            activity: {}
                        });
                    }).then(() => {
                        let modelId = reduxUtility.getModelId(this.props);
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
                this.setState({
                    activities: activities
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ActivityManagementPage,
    stateProps: [
        'lang',
        'appState',
        'regions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});