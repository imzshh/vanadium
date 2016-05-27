/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Modal} from 'antd';
import {deleteMonitoring} from '../apis/monitoringManagementApi';
import {listDevices} from '../apis/devicesApi';
import {listDeletedFeatures} from '../apis/modelApi';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import DeletedMonitoringTable from '../components/DeletedMonitoringTable';
import RegionManagementForm from '../components/RegionManagementForm';
import NewFunctionSizeForm from '../components/NewFunctionSizeForm';
import EditFunctionSizeForm from '../components/EditFunctionSizeForm';
import DeviceModal from '../components/DeviceModal';

const confirm = Modal.confirm;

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
            deviceVisible:false,
            DeletedMonitoringVisible:false,
            feature: {},
            devices: []
        }
    }
    render(){
        let {lang} = this.props;
        let {partId,regionId,feature,addVisible,editVisible,regionVisible,deviceVisible,DeletedMonitoringVisible,deletedFeatures,devices} = this.state;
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
                    <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.deletedMonitoring}</Button>
                    <Button>{lang.leadMonitoringMessage}</Button>
                    <Button onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                    <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>

                    <NewFunctionSizeForm partId={partId} addVisible={addVisible} onDisplay={this.handleDisplayAddFeatureModal.bind(this)}/>
                    <EditFunctionSizeForm partId={partId} editVisible={editVisible} feature={feature} onDisplay={this.handleDisplayEditFeatureModal.bind(this)}/>
                    <RegionManagementForm partId={partId} regionVisible={regionVisible} features={features} regions={regions} onDisplay={this.handleDisplayRegionModal.bind(this)}/>
                    <DeletedMonitoringTable partId={partId} onGetFeatures={this.handleDeletedMonitoringClick.bind(this)} features={deletedFeatures} DeletedMonitoringVisible={DeletedMonitoringVisible} onDisplay={this.handleDisplayDeletedMonitoringModal.bind(this)}/>
                    <DeviceModal deviceVisible={deviceVisible} devices={devices} feature={feature} onDisplay={this.handleDisplayDeviceModal.bind(this)} onListDevices={this.getDevicesList.bind(this)}/>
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

    handlerRelevantDeviceClick(){
        let {feature} = this.state;
        if(feature.key){
            this.getDevicesList();
            this.setState({
                deviceVisible:true
            });
        }
    }

    getDevicesList(){
        let {feature} = this.state;
        if(feature&&feature.key){
            listDevices(feature.key).then(({response,body}) => {
                this.setState({
                    devices:body.devices
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleDisplayDeviceModal(visible){
        this.setState({
            deviceVisible:visible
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