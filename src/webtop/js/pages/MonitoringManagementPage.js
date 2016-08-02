/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Input,Modal} from 'antd';
import {deleteMonitoring} from '../apis/monitoringManagementApi';
import {listDevices} from '../apis/devicesApi';
import {listDeletedFeatures} from '../apis/modelApi';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import DeletedMonitoringTable from '../components/DeletedMonitoringTable';
import RegionManagementModal from '../components/RegionManagementModal';
import FunctionSizeModal from '../components/FunctionSizeModal';
import DeviceModal from '../components/DeviceModal';

const confirm = Modal.confirm;

class MonitoringManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            deletedFeatures:[],
            queryValue: '',
            functionSizeVisible:false,
            regionVisible:false,
            deviceVisible:false,
            DeletedMonitoringVisible:false,
            feature: {},
            tableHeight: null,
            devices: []
        }
    }
    render(){
        let {lang} = this.props;
        let {feature,regionVisible,deviceVisible,DeletedMonitoringVisible,deletedFeatures,devices,functionSizeVisible,queryValue,tableHeight} = this.state;
        const {partId,regionId} = this.props.params;
        let pId = '',rId = '';
        if(partId && !isNaN(parseInt(partId))){
            pId = partId;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            rId = partId;
        }
        let model = this.getModel(this.props);
        let features = [];
        let regions = [];
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        return (
            <div className='v-chart-container' ref='container'>
                <div className="v-toolbar v-btn-list-padding">
                    <Button type="primary" onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                    <Button onClick={this.handlerEditFeatureClick.bind(this)}>{lang.edit}</Button>
                    <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                    <Button onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                    <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.deletedMonitoring}</Button>
                    <Button>{lang.leadMonitoringMessage}</Button>
                    <Button onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                    <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                    <div className='v-points-query-input'>
                        <Input type="text" placeholder={lang.query} onChange={this.handleQueryInputValueChange.bind(this)}/>
                    </div>
                    <FunctionSizeModal partId={pId} functionSizeVisible={functionSizeVisible} feature={feature} onDisplay={this.handleDisplayFeatureModal.bind(this)}/>
                    <RegionManagementModal partId={pId} regionVisible={regionVisible} features={features} regions={regions} onDisplay={this.handleDisplayRegionModal.bind(this)}/>
                    <DeletedMonitoringTable partId={pId} onGetFeatures={this.handleDeletedMonitoringClick.bind(this)} features={deletedFeatures} DeletedMonitoringVisible={DeletedMonitoringVisible} onDisplay={this.handleDisplayDeletedMonitoringModal.bind(this)}/>
                    <DeviceModal deviceVisible={deviceVisible} devices={devices} feature={feature} onDisplay={this.handleDisplayDeviceModal.bind(this)} onListDevices={this.getDevicesList.bind(this)}/>
                </div>
                <div className='v-padding-left-right-ten'>
                    <MonitoringManagementTable queryValue={queryValue} height={tableHeight} onClickRow={this.handleGetFeature.bind(this)} lang={lang} regionId={rId}
                                               features={features} regions={regions}/>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {partId} = this.props.params;
        const model = this.getModel(this.props);
        if(model){
            const features = model.get('features');
            if (!features) {
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    componentDidMount(){
        let myDiv = ReactDOM.findDOMNode(this.refs.container);
        this.setState({
            tableHeight: myDiv.offsetHeight - 135
        });
    }

    componentWillReceiveProps(nextProps) {
        let myDiv = ReactDOM.findDOMNode(this.refs.container);
        const {tableHeight} = this.state;
        if(myDiv){
            let countFlag = 1;
            window.addEventListener('resize', () => {
                if(tableHeight != myDiv.offsetHeight && countFlag == 1){
                    this.setState({
                        tableHeight: myDiv.offsetHeight - 135
                    });
                }
            });
        }
    }

    componentWillUpdate(nextProps){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            const {partId} = nextProps.params;
            const model = this.getModel(nextProps);
            if(model){
                const features = model.get('features');
                if (!features) {
                    nextProps.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    getModel(props) {
        const {partId} = props.params;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = props;
            const model = models.getById(partId);
            return model;
        }else{
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
        return null;
    }

    handleQueryInputValueChange(e){
        this.setState({
            queryValue: e.target.value
        });
    }

    handleGetFeature(feature){
        this.setState({
            feature:feature
        });
    }

    handlerDeleteFeature(){
        let {lang,setError,} = this.props;
        let {feature} = this.state;
        if(feature.key){
            confirm({
                title: lang.sureDeletePoint + '\"'+ feature.name +'\"？',
                onOk: () => {
                    deleteMonitoring(feature.key).then(({response, body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).then(() => {
                        const {partId} = this.props.params;
                        if(partId && !isNaN(parseInt(partId))){
                            this.props.getModelDetailRequest({modelId:partId});
                        }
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
            functionSizeVisible: true,
            feature: {}
        });
    }

    handlerEditFeatureClick(){
        let {feature} = this.state;
        if(feature.key){
            this.setState({
                functionSizeVisible:true
            });
        }
    }

    handleDisplayFeatureModal(visible){
        this.setState({
            functionSizeVisible:visible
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
        let {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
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
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});