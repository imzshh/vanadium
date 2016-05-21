/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Input,message,Table,Modal} from 'antd';
import {deleteMonitoring} from '../apis/monitoringManagementApi';
import {mvDevice,addDevice} from '../apis/devicesApi';
import {listDeletedFeatures} from '../apis/modelApi';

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
        )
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
            deletedFeatures:[],
            addVisible:false,
            editVisible:false,
            regionVisible:false,
            DeletedMonitoringVisible:false,
            feature: {}
        }
    }
    render(){
        let {lang} = this.props;
        let {partId,regionId,feature,addVisible,editVisible,regionVisible,DeletedMonitoringVisible,deletedFeatures} = this.state;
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
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                    <Button onClick={this.handlerEditFeatureClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                    <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.didDeleteMonitoring}</Button>
                    <Button>{lang.leadMonitoringMessage}</Button>
                    <Button onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                    <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>

                    <NewFunctionSizeForm partId={partId} addVisible={addVisible} onDisplay={this.handleDisplayAddFeatureModal.bind(this)}/>
                    <EditFunctionSizeForm partId={partId} editVisible={editVisible} feature={feature} onDisplay={this.handleDisplayEditFeatureModal.bind(this)}/>
                    <RegionManagementForm partId={partId} regionVisible={regionVisible} features={features} regions={regions} onDisplay={this.handleDisplayRegionModal.bind(this)}/>
                    <DeletedMonitoringTable partId={partId} onGetFeatures={this.handleDeletedMonitoringClick.bind(this)} features={deletedFeatures} DeletedMonitoringVisible={DeletedMonitoringVisible} onDisplay={this.handleDisplayDeletedMonitoringModal.bind(this)}/>
                    <LeadMonitoringMessageTable lang={lang}/>
                </div>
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

    }

    handlerNewFunctionSizeClick(){
        this.setState({
            addVisible:true
        });
    }

    handleDisplayAddFeatureModal(visible){
        this.setState({
            addVisible:visible
        });
    }

    handlerEditFeatureClick(){
        let {feature} = this.state;
        if(feature.key){
            this.setState({
                editVisible:true
            });
        }
    }

    handleDisplayEditFeatureModal(visible){
        this.setState({
            editVisible:visible
        });
    }

    handlerRegionManagementClick(){
        this.setState({
            regionVisible:true
        });
    }

    handleDisplayRegionModal(visible){
        this.setState({
            regionVisible:visible
        });
    }

    handleDeletedMonitoringClick(){
        let {partId} = this.state;
        if(partId){
            listDeletedFeatures(partId).then(({response,body}) => {
                this.setState({
                    deletedFeatures:body.features,
                    DeletedMonitoringVisible:true
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleDisplayDeletedMonitoringModal(visible){
        this.setState({
            DeletedMonitoringVisible:visible
        });
    }
}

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