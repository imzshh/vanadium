/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Button,message,Input,Modal} from 'antd';
import {deleteDimensions,listFixtures} from '../apis/dimensionsApi';
import {listDeletedFeatures} from '../apis/modelApi';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import LeadDimensionsMessageModal from '../components/LeadDimensionsMessageModal';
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
            leadDimensionsModalVisible: false,
            regionVisible:false,
            deviceVisible:false,
            DeletedMonitoringVisible:false,
            feature: {},
            fixtures: [],
            IsCreateDimension: false,
        };
    }
    render(){
        let {lang,params,appState,parts} = this.props;
        let {feature,regionVisible,deviceVisible,DeletedMonitoringVisible,deletedFeatures,fixtures,functionSizeVisible,queryValue,leadDimensionsModalVisible,isCreateDimension} = this.state;
        const {partId,regionId} = this.props.params;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {permission} = webtopUtility.getPartPermissionsByPartId(parts,partId);
        let pId = '',rId = '',hasDimensionManagement = false;
        if(isAdmin || (permission && permission["DimensionManagement"])){
            hasDimensionManagement = true;
        }
        if(partId){
            pId = partId;
        }
        if(regionId){
            rId = partId;
        }
        let model = this.getModel(this.props);
        let dimensions = [];
        let regions = [];
        if(model){
            dimensions = model.get('dimensions');
            regions = model.get('regions');
        }
        const exportDimensionsUrl = `/export/dimensions?modelId=${partId}`;
        return (
            <div ref='container'>
                {
                    hasDimensionManagement ?
                        <div className="v-toolbar v-btn-list-padding">
                            <Button onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                            <Button onClick={this.handlerNewDimensionClick.bind(this)}>{lang.createDimension}</Button>
                            <Button onClick={this.handlerEditFeatureClick.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                            <Button onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                            <Button onClick={this.handleDeletedMonitoringClick.bind(this)}>{lang.deletedMonitoring}</Button>
                            <Button onClick={this.handleLeadMonitoringMessageClick.bind(this)}>{lang.leadMonitoringMessage}</Button>
                            <Button><a href={exportDimensionsUrl}>{lang.exportMonitoringMessage}</a></Button>
                            <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                            <div className='v-points-query-input'>
                                <Input type="text" placeholder={lang.query} onChange={this.handleQueryInputValueChange.bind(this)}/>
                            </div>
                            <LeadDimensionsMessageModal partId={partId} visible={leadDimensionsModalVisible} onShowModal={this.handleShowOrHideLeadDimensionsModal.bind(this)}/>
                            <FunctionSizeModal partId={pId} isCreateDimension={isCreateDimension} functionSizeVisible={functionSizeVisible} feature={feature} onShowModal={this.handleDisplayFeatureModal.bind(this)}/>
                            <RegionManagementModal partId={pId} regionVisible={regionVisible} dimensions={dimensions} regions={regions} onShowModal={this.handleDisplayRegionModal.bind(this)}/>
                            <DeletedMonitoringTable partId={pId} onGetFeatures={this.handleDeletedMonitoringClick.bind(this)} dimensions={deletedFeatures} DeletedMonitoringVisible={DeletedMonitoringVisible} onShowModal={this.handleDisplayDeletedMonitoringModal.bind(this)}/>
                            <DeviceModal deviceVisible={deviceVisible} fixtures={fixtures} feature={feature} onShowModal={this.handleDisplayDeviceModal.bind(this)} onListDevices={this.getDevicesList.bind(this)}/>
                        </div> : ""
                }
                <div className='v-padding-left-right-ten'>
                    <MonitoringManagementTable queryValue={queryValue} onClickRow={this.handleGetFeature.bind(this)} lang={lang} regionId={rId} context={this.context}
                                               params={params} dimensions={dimensions} regions={regions}/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {parts} = this.props;
        const {partId} = this.props.params;
        const model = this.getModel(this.props);
        if(model){
            const dimensions = model.get('dimensions');
            if (!dimensions) {
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
        if(!parts || !parts.count()){

        }
    }

    componentWillReceiveProps(nextProps){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.parts != this.props.parts ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            const {partId} = nextProps.params;
            const model = this.getModel(nextProps);
            if(model){
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowOrHideLeadDimensionsModal(visible){
        this.setState({
            leadDimensionsModalVisible: visible
        });
    }

    getModel(props) {
        const {partId} = props.params;
        if(partId){
            const {parts} = props;
            const model = parts.getById(partId);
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
                    deleteDimensions(feature.key).then(({response, body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).then(() => {
                        const {partId} = this.props.params;
                        if(partId){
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

    handleLeadMonitoringMessageClick(){
        this.setState({
            leadDimensionsModalVisible: true
        });
    }

    handlerNewFunctionSizeClick(){
        this.setState({
            functionSizeVisible: true,
            feature: {},
            isCreateDimension : false,
        });
    }

    handlerNewDimensionClick(){
        this.setState({
            functionSizeVisible: true,
            feature: {},
            isCreateDimension : true,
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
        if(partId){
            listDeletedFeatures(partId).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        deletedFeatures:body.dimensions,
                        DeletedMonitoringVisible:true
                    });
                }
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
            listFixtures(feature.key).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        fixtures:body.fixtures
                    });
                }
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

MonitoringManagementPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: MonitoringManagementPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'parts',
        'dimensions',
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
    ]
});