/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,message,Table,Modal} from 'antd';
import {listDeletedFeatures,recoverFeature} from '../apis/modelApi';

const confirm = Modal.confirm;

class DeletedMonitoringTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            didDeleteMonitoringVisible:false,
            features:[],
            featureId: ''
        }
    }

    render(){
        let {lang} = this.props;
        let {features} = this.state;
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        },{
            title:lang.description,
            dataIndex:'description'
        },{
            title:lang.deleteTime,
            dataIndex:'deletedAt'
        }];
        let dataSource = this.handleFormatFeatures(features);

        return(
            <Row>
                <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.didDeleteMonitoring}</Button>
                <Modal title={lang.didDeleteMonitoring} visible={this.state.didDeleteMonitoringVisible}
                       footer={[]} onCancel={this.handleDeletedMonitoringCancel.bind(this)}>
                    <Row>
                        <Button type="primary" onClick={this.handleRecoverFeatures.bind(this)}>{lang.recovery}</Button>
                    </Row>
                    <Row style={{marginTop:'1em'}}>
                        <Table onRowClick={this.handleSelectedFeature.bind(this)} dataSource={dataSource} columns={columns} size='middle' pagination={false} bordered/>
                    </Row>
                </Modal>
            </Row>
        )
    }

    handleRecoverFeatures(){
        let {lang} = this.props;
        let {featureId} = this.state;
        if(featureId){
            recoverFeature(featureId).then(({response,body}) => {
                message.success(lang.recoverSuccessfully);
                this.setState({
                    featureId: ''
                });
            }).then(() => {
                this.handleDeletedMonitoringClick();
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleSelectedFeature(data,index){
        this.setState({
            featureId: data.key
        });
    }

    handleFormatFeatures(features){
        let dataSource = [];
        if(features){
            features.forEach(feature => {
                let dimensions = feature.dimensions;
                dimensions.forEach(dimension => {
                    let obj ={};
                    let delDate = dimension.deletedAt;
                    if(delDate){
                        let date = delDate.split('T');
                        let time = date[1].split('.');
                        delDate = date[0] + ' ' + time[0];
                    }
                    obj.name = feature.name;
                    if(dimension.name){
                        obj.name = feature.name + '[' + dimension.name + ']';
                    }
                    obj.key = dimension.id;
                    obj.description = dimension.description;
                    obj.deletedAt = delDate;
                    dataSource.push(obj);
                });
            });
        }
        return dataSource;
    }

    handleDeletedMonitoringClick(){
        let {partId} = this.props;
        if(partId){
            listDeletedFeatures(partId).then(({response,body}) => {
                this.setState({
                    features:body.features,
                    didDeleteMonitoringVisible:true
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleDeletedMonitoringCancel(){
        this.setState({
            didDeleteMonitoringVisible:false
        });
    }
}

export default reduxUtility.connectComponent({
    component: DeletedMonitoringTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});