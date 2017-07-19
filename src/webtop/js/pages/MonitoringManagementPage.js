/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import MonitoringManagementTable from '../components/MonitoringManagementTable';
import LeadDimensionsMessageModal from '../components/LeadDimensionsMessageModal';
import DeletedMonitoringTable from '../components/DeletedMonitoringTable';
import RegionManagementModal from '../components/RegionManagementModal';
import FunctionSizeModal from '../components/FunctionSizeModal';
import DeviceModal from '../components/DeviceModal';
import {Button, message, Input, Modal} from 'antd';
const confirm = Modal.confirm;

import {deleteDimensions,listFixtures} from '../apis/dimensionsApi';
import {listDeletedFeatures} from '../apis/modelApi';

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
        const {lang, params, appState, parts} = this.props;
        const {feature, regionVisible, deviceVisible, DeletedMonitoringVisible, deletedFeatures, fixtures, functionSizeVisible,
            queryValue, leadDimensionsModalVisible, isCreateDimension} = this.state;
        const {partId='', regionId=''} = this.props.params;

        const part = parts && partId && parts.getById(partId);
        const hasDimensionManagementPermission = part && webtopUtility.hasPermissionOfDimensionManagement(appState,part);
        let dimensions = [];
        let regions = [];
        if(part){
            dimensions = part.get('dimensions');
            regions = part.get('regions');
        }
        const exportDimensionsUrl = `/export/dimensions?modelId=${partId}`;

        return (
            <div ref='container'>
                {
                    hasDimensionManagementPermission ?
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
                            <LeadDimensionsMessageModal partId={partId} visible={leadDimensionsModalVisible}
                                                        onShowModal={this.handleShowOrHideLeadDimensionsModal.bind(this)}/>
                            <FunctionSizeModal partId={partId} isCreateDimension={isCreateDimension} functionSizeVisible={functionSizeVisible} feature={feature}
                                               onShowModal={this.handleDisplayFeatureModal.bind(this)}/>
                            <RegionManagementModal partId={partId} regionVisible={regionVisible} dimensions={dimensions} regions={regions}
                                                   onShowModal={this.handleDisplayRegionModal.bind(this)}/>
                            <DeletedMonitoringTable partId={partId} dimensions={deletedFeatures} DeletedMonitoringVisible={DeletedMonitoringVisible}
                                                    onGetFeatures={this.handleDeletedMonitoringClick.bind(this)}
                                                    onShowModal={this.handleDisplayDeletedMonitoringModal.bind(this)}/>
                            <DeviceModal deviceVisible={deviceVisible} fixtures={fixtures} feature={feature}
                                         onShowModal={this.handleDisplayDeviceModal.bind(this)}
                                         onListDevices={this.getDevicesList.bind(this)}/>
                        </div> : ""
                }
                <div className='v-padding-left-right-ten'>
                    <MonitoringManagementTable queryValue={queryValue} onClickRow={this.handleGetFeature.bind(this)} lang={lang} regionId={regionId} context={this.context}
                                               params={params} dimensions={dimensions} regions={regions}/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        partId && reduxUtility.getModelDetailsByModelId(partId,this.props);
    }

    componentDidUpdate(nextProps){
        const {partId} = this.props.params;
        const isUpdate = nextProps.params.partId != partId && partId;
        if(isUpdate){
            reduxUtility.getModelDetailsByModelId(partId,this.props);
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

    handleQueryInputValueChange(e){
        this.setState({
            queryValue: e.target.value
        });
    }

    handleGetFeature(feature){
        this.setState({
            feature: feature
        });
    }

    handlerDeleteFeature(){
        const {lang, setError} = this.props;
        const {feature} = this.state;
        if(feature.key){
            confirm({
                title: lang.sureDeletePoint + '\"'+ feature.name +'\"？',
                onOk: () => {
                    deleteDimensions(feature.key).then(({response, body}) => {
                        if(this.isMountedFlag){
                            message.success(lang.deletedSuccessfully);
                        }
                    }).then(() => {
                        if(this.isMountedFlag){
                            const {partId} = this.props.params;
                            partId && this.props.getModelDetailRequest({modelId: partId});
                        }
                    }).catch(err => {
                        this.isMountedFlag && setError(err);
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
            isCreateDimension: false,
        });
    }

    handlerNewDimensionClick(){
        this.setState({
            functionSizeVisible: true,
            feature: {},
            isCreateDimension: true,
        });
    }

    handlerEditFeatureClick(){
        const {feature} = this.state;
        if(feature.key){
            this.setState({
                functionSizeVisible: true
            });
        }
    }

    handleDisplayFeatureModal(visible){
        this.setState({
            functionSizeVisible: visible
        });
    }

    handlerRegionManagementClick(){
        this.setState({
            regionVisible: true
        });
    }

    handleDisplayRegionModal(visible){
        this.setState({
            regionVisible: visible
        });
    }

    handleDeletedMonitoringClick(){
        const {partId} = this.props.params;
        if(partId){
            listDeletedFeatures(partId).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        deletedFeatures: body.dimensions,
                        DeletedMonitoringVisible: true
                    });
                }
            }).catch(err => {
                this.isMountedFlag && this.props.setError(err);
            });
        }
    }

    handleDisplayDeletedMonitoringModal(visible){
        this.setState({
            DeletedMonitoringVisible: visible
        });
    }

    handlerRelevantDeviceClick(){
        const {feature} = this.state;
        if(feature.key){
            this.getDevicesList();
            this.setState({
                deviceVisible: true
            });
        }
    }

    getDevicesList(){
        const {feature} = this.state;
        if(feature && feature.key){
            listFixtures(feature.key).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        fixtures: body.fixtures
                    });
                }
            }).catch(err => {
                this.isMountedFlag && this.props.setError(err);
            });
        }
    }

    handleDisplayDeviceModal(visible){
        this.setState({
            deviceVisible: visible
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
        'parts',
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
    ]
});