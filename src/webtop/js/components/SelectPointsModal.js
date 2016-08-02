/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component} from 'react';
import {Row,Col,Select,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;
const Option = Select.Option;

import PartsTree from '../components/PartsTree';

class SelectPointsModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRows:[],
            Visible:false,
            regionId:undefined,
            partId: null,
            featureValue: ''
        }
    }

    render() {
        let {lang,visible,shopId} = this.props;
        let {featureValue,selectedRows,regionId} = this.state;
        let dataSource = [],pageSize = 15,features = [],regions = [];
        let model = this.getModel();
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        if(features){
            dataSource = this.handlerGetPoint(features,regions,regionId);
        }
        if(featureValue){
            let data = [];
            dataSource.forEach(item => {
                let name = (item.name).toUpperCase();
                if(name.indexOf(featureValue.toUpperCase()) != -1){
                    data.push(item);
                }
            });
            dataSource = data;
        }

        let loopRegions = data => data.map((item) => {
            return <Option key={item.get('id')} value={item.get('id')}>{item.get('name')}</Option>;
        });
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        return(
            <Modal title={lang.pointSelect} visible={visible} onOk={this.handlerSelectPointsOk.bind(this)}
                   okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                <ul className='v-top-tools'>
                    <li>
                        <Button style={{width:'100%'}} onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                    </li>
                    <li>
                        <Select value={regionId} allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion}
                                onChange={this.handlerSelectRegion.bind(this)}>{loopRegions(regions)}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={featureValue} onChange={this.handeChangeValue.bind(this)}/>
                    </li>
                </ul>

                <div className='v-select-point-content-div'>
                    <div className='v-left-part-tree'>
                        <PartsTree shopId={shopId} noShowLevel='region' onSelect={this.handleSelectedPartId.bind(this)}></PartsTree>
                    </div>
                    <div className='v-right-point-table'>
                        <Table onRowClick={this.handleTableRowClick.bind(this)} pagination={{ pageSize: pageSize ,total:dataSource.length}}
                               rowClassName={this.settingRowStyle.bind(this)} scroll={{ y: 240 }} bodyStyle={{height: 350}} columns={columns} dataSource={dataSource}/>
                    </div>
                </div>
            </Modal>
        )
    }

    componentWillUpdate(nextProps,nextState){
        const {partId} = nextState;
        if(partId != this.state.partId && partId){
            const {models} = nextProps;
            const model = models.getById(partId);
            const features = model.get('features');
            if (!features) {
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    settingRowStyle(value){
        const {dimensionId} = this.state;
        let className = '';
        if(dimensionId == value.key){
            className = 'v-table-tr';
        }
        return className;
    }

    handleSelectedPartId(key){
        let part = key[0].split('_');
        if(part[0] == 'part'){
            this.setState({
                partId: part[1],
                regionId: undefined
            });
        }
    }

    getModel() {
        let modelId = this.state.partId;
        if(!modelId || isNaN(parseInt(modelId))){
            return null;
        }
        const {models} = this.props;;
        const model = models.getById(modelId);
        return model;
    }

    handleTableRowClick(data){
        const {dimensionId} = this.state;
        let key = data.key;
        if(key == dimensionId){
            key = '';
        }
        this.setState({
            dimensionId: key
        });
    }

    handeChangeValue(e){
        this.setState({
            featureValue:e.target.value
        });
    }

    handlerGetAllPoint(){
        this.setState({
            regionId: undefined
        });
    }

    handlerSelectRegion(key){
        this.setState({
            regionId:key
        });
    }

    handlerGetPoint(features,regions,regionId){
        let dataSource = [];
        if(regionId){
            if (regions) {
                regions.forEach(region => {
                    if(regionId == region.get('id')){
                        let dimensionIdsOfRegion = region.get('dimensionIds');
                        features.forEach(feature => {
                            let dimensions = feature.get('dimensions');
                            dimensions.forEach(dimension => {
                                if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                    return;
                                }
                                let featureName = feature.get('name');
                                if(dimension.get('code')){
                                    featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                                }
                                let obj = {
                                    name: featureName,
                                    key: dimension.get('id')
                                };
                                dataSource.push(obj);
                            });
                        });
                    }
                });
            }
        }else{
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let featureName = feature.get('name');
                    if(dimension.get('code')){
                        featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                    }
                    let obj = {
                        name: featureName,
                        key: dimension.get('id')
                    };
                    dataSource.push(obj);
                });
            });
        }
        return dataSource;
    }

    handlerSelectPointsOk(){
        let dimensionId = this.state.dimensionId;
        if(this.props.onSelectPoints){
            this.props.onSelectPoints(dimensionId);
        }
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }

    handlerSelectPointsCancel(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsModal,
    stateProps: [
        'lang',
        'appState',
        'features',
        'models',
        'groups',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listGroupsRequest'
    ]
});