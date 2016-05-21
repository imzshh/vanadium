/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Input,message,Table,Modal} from 'antd';
import {deleteMonitoring} from '../apis/monitoringManagementApi';
import {mvDevice,addDevice} from '../apis/devicesApi';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import DeletedMonitoringTable from '../components/DeletedMonitoringTable';
import RegionManagementForm from '../components/RegionManagementForm';
import NewFunctionSizeForm from '../components/NewFunctionSizeForm';
import EditFunctionSizeForm from '../components/EditFunctionSizeForm';

const confirm = Modal.confirm;

class LeadMonitoringMessageTable extends Component {
    constructor(props){
        super(props);
        this.state = {
            leadMonitoringMessageVisible:false
        }
    }

    render(){
        let {lang} = this.props;
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'monitoringName'
        },{
            title:'UT',
            dataIndex:'UT'
        },{
            title:'LT',
            dataIndex:'LT'
        },{
            title:'US',
            dataIndex:'US'
        },{
            title:'LS',
            dataIndex:'LS'
        },{
            title:'UR',
            dataIndex:'UR'
        },{
            title:'LR',
            dataIndex:'LR'
        },{
            title:lang.cpUpperLimit,
            dataIndex:'cpUpperLimit'
        },{
            title:lang.cpLowerLimit,
            dataIndex:'cpLowerLimit'
        },{
            title:lang.cpkUpperLimit,
            dataIndex:'cpkUpperLimit'
        },{
            title:lang.cpkLowerLimit,
            dataIndex:'cpkLowerLimit'
        },{
            title:lang.sixUpperLimit,
            dataIndex:'sixUpperLimit'
        },{
            title:lang.sixLowerLimit,
            dataIndex:'sixLowerLimit'
        },{
            title:lang.monitoringLevel,
            dataIndex:'monitoringLevel'
        },{
            title:lang.monitoringDescription,
            dataIndex:'monitoringDescription'
        }];
        let dataSource = [{
            key:'1',
            monitoringName:'wrr',
            UT:'ddg',
            LT:'wew',
            US:'kl44',
            LS:'2775',
            UR:'2.55',
            LR:'2.17',
            cpUpperLimit:'7878',
            cpLowerLimit:'554',
            cpkUpperLimit:'3654',
            cpkLowerLimit:'5898',
            sixUpperLimit:'3465',
            sixLowerLimit:'5687',
            monitoringLevel:'wewe',
            monitoringDescription:'6589'
        }];
        return(
            <Row>
                <Button onClick={this.handlerLeadMonitoringMessageClick.bind(this)}>{lang.leadMonitoringMessage}</Button>
                <Modal title={lang.leadMonitoringMessage} visible={this.state.leadMonitoringMessageVisible} width='100em' okText={lang.lead}
                       cancel={lang.cancel} onOk={this.handlerLeadMonitoringMessageOk.bind(this)} onCancel={this.handlerLeadMonitoringMessageCancel.bind(this)}>
                    <Row>
                        <Col span='2'>1.{lang.chooseLeadFile}</Col>
                        <Col span='16'>
                            <Input type='file'/>
                        </Col>
                    </Row>
                    <Row style={{marginTop:'1em'}}>
                        <Row>2.{lang.leadMessagePreview}</Row>
                        <Table dataSource={dataSource} columns={columns} size='middle' pagination={false} bordered/>
                    </Row>
                </Modal>
            </Row>
        )
    }

    handlerLeadMonitoringMessageClick(){
        this.setState({
            leadMonitoringMessageVisible:true
        });
    }

    handlerLeadMonitoringMessageOk(){
        this.setState({
            leadMonitoringMessageVisible:false
        });
    }

    handlerLeadMonitoringMessageCancel(){
        this.setState({
            leadMonitoringMessageVisible:false
        });
    }
}

class MonitoringManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            partId:'',
            regionId:'',
            feature: {}
        }
    }
    render(){
        let {lang,devicesList} = this.props;
        console.log(devicesList);
        let {partId,regionId,feature} = this.state;
        let model = this.getModel(this.props);
        let features = [];
        let regions = [];
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.monitoringManagement}</div>
                <Row type='flex' className="v-toolbar">
                    <Col>
                        <NewFunctionSizeForm partId={partId} onSuccess={this.handleAddFeatureSuccess.bind(this)}/>
                    </Col>
                    <Col offset='1'>
                        <EditFunctionSizeForm partId={partId} feature={feature} onSuccess={this.handleEditFeatureSuccess.bind(this)}/>
                    </Col>
                    <Col offset='1'>
                        <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                    </Col>
                    <Col offset='1'>
                        <RegionManagementForm partId={partId} features={features} regions={regions}/>
                    </Col>
                    <Col offset='1'>
                        <DeletedMonitoringTable partId={partId}/>
                    </Col>
                    <Col offset='1'>
                        <LeadMonitoringMessageTable lang={lang}/>
                    </Col>
                    <Col offset='1'>
                        <Button onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                    </Col>
                    <Col offset='1'>
                        <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                    </Col>
                </Row>
                <MonitoringManagementTable onClickRow={this.handleGetFeature.bind(this)} lang={lang} regionId={regionId} features={features} regions={regions}/>
            </div>
        )
    }

    getModel(props) {
        const {partCatalogCurrentNode} = props.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return null;
        }
        const {models, regions} = props;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        const model = models.getById(modelId);
        return model;
    }

    componentWillReceiveProps(nextProps){
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId,regionId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        this.setState({
            partId:modelId,
            regionId:regionId
        });
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }

    handleAddFeatureSuccess(flag){
        if(flag){
            let {partId} = this.state;
            this.props.getModelDetailRequest({modelId:partId});
        }
    }

    handleEditFeatureSuccess(flag){
        if(flag){
            let {partId} = this.state;
            this.props.getModelDetailRequest({modelId:partId});
        }
    }

    handleGetFeature(feature){
        this.setState({
            feature:feature
        });
    }

    handlerDeleteFeature(){
        let {lang,setError,} = this.props;
        let {feature,partId} = this.state;
        if(feature.key){
            confirm({
                title: lang.sureDeletePoint + '\"'+ feature.name +'\"？',
                onOk: () => {
                    deleteMonitoring(feature.key).then(({response, body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).then(() => {
                        this.props.getModelDetailRequest({modelId:partId});
                    }).catch(err => {
                        setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }

    handlerExportMonitoringMessageClick(){

    }

    handlerRelevantDeviceClick(){
        let {feature} = this.state;
        this.props.devicesListRequest(feature.key);
    }
}

MonitoringManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: MonitoringManagementPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models',
        'devicesList'
    ],
    actionProps: [
        'setError',
        'devicesListRequest',
        'getModelDetailRequest'
    ]
});