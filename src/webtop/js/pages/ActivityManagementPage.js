/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Modal,Table} from 'antd';
import {listActivities,addActivity,editActivity,deleteActivity} from '../apis/activityManagementApi';

class ActivityManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            activities: [],
            modelId: ''
        };
    }

    render(){
        let {lang} = this.props;
        let {activities} = this.state;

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
            title: lang.activity,
            dataIndex: 'nextSampleCode',
            width: 100
        }];
        if(activities){
            activities.forEach(item => {
                item.key = item.id;
                let createdAt = item.createdAt;
                if(createdAt){
                    let dateTime = createdAt.split('T');
                    let time = dateTime[1].split('.');
                    item.createdAt = dateTime[0] + ' ' + time[0];
                }
            });
        }

        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.activity}</div>
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.handleAddClick.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleEditClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handleDeleteClick.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handleContrastClick.bind(this)}>{lang.contrast}</Button>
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

    }

    handleEditClick(){

    }

    handleDeleteClick(){

    }

    handleContrastClick(){

    }

    handleSelected(data){

    }

    handleListActivities(modelId){
        listActivities(modelId).then(({response,body}) => {
            this.setState({
                activities: body.activities
            });
            console.log(body.activities);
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