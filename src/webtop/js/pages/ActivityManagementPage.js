/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Modal,Table} from 'antd';
import {listActivities,deleteActivity} from '../apis/activityManagementApi';
import ActivityManagementForm from '../components/ActivityManagementForm';

const confirm = Modal.confirm;

class ActivityManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            activities: [],
            modelId: '',
            isAdd: true,
            activity: {}
        };
    }

    render(){
        let {lang} = this.props;
        let {activities,activity,visible,isAdd,modelId} = this.state;
        console.log(activities);
        console.log(123);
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
            <div>
                <div className="v-breadcrumb-bar">{lang.activity}</div>
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handleContrastClick.bind(this)}>{lang.contrast}</Button>
                    <ActivityManagementForm modelId={modelId} isAdd={isAdd} activity={activity} visible={visible} onDisplay={this.handleCancelModal.bind(this)} onListActivity={this.handleListActivities.bind(this)}/>
                </div>
                <Table columns={columns} dataSource={activities} onRowClick={this.handleSelected.bind(this)} useFixedHeader bordered></Table>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {regions} = nextProps;
        let modelId,regionId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        this.setState({
            modelId: modelId
        });
        this.handleListActivities(modelId);
    }

    handleAddClick(){
        this.setState({
            visible: true,
            activity: {},
            isAdd: true
        });
    }

    handleEditClick(){
        let {activity} = this.state;
        if(activity.key){
            this.setState({
                visible: true,
                isAdd: false
            });
        }
    }

    handleCancelModal(visible){
        this.setState({
            visible: visible
        });
    }

    handleDeleteClick(){
        let {lang,setError} = this.props;
        let {activity,modelId} = this.state;
        if(activity.key){
            confirm({
                title: lang.confirmDeleteActivity,
                onOk: () => {
                    deleteActivity(activity.key).then(({response,body}) => {
                        message.success(lang.editSuccessfully);
                        this.setState({
                            activity: {}
                        });
                    }).then(() => {
                        this.handleListActivities(modelId);
                    }).catch(err => {
                        setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }

    handleContrastClick(){

    }

    handleSelected(data){
        this.setState({
            activity: data
        });
    }

    handleListActivities(modelId){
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

export default reduxUtility.connectComponent({
    component: ActivityManagementPage,
    stateProps: [
        'lang',
        'appState',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});