/**
 * Created by benyue.liu on 2016/5/17.
 */
import React, {Component} from 'react';
import {Row,Col,Select,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;
const Option = Select.Option;

class SelectPointsForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedDimensions: [],
            selectedRows:[],
            Visible:false,
            regionId:'',
            featureValue: ''
        }
    }

    render() {
        let {lang,pointsVisible} = this.props;
        let {featureValue,selectedRows,regionId} = this.state;
        let dataSource = [],pageSize = 15,features = [],regions = [];
        let model = this.getModel(this.props);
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
                let name = (item.name).toUpperCase()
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
        const rowSelection = {
            selectedRowKeys: selectedRows,
            onChange:(selectedRowKeys, selectedRows) => {
                this.setState({
                    selectedDimensions: selectedRows,
                    selectedRows:selectedRowKeys
                });
            }
        };
        return(
            <Modal title={lang.pointSelect} visible={pointsVisible} onOk={this.handlerSelectPointsOk.bind(this)}
                   okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                <ul className='v-top-tools'>
                    <li>
                        <Button style={{width:'100%'}} onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                    </li>
                    <li>
                        <Select allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion} onChange={this.handlerSelectRegion.bind(this)}>{loopRegions(regions)}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={featureValue} onChange={this.handleChangeValue.bind(this)}/>
                    </li>
                </ul>
                <div className='v-table-no-border-bottom'>
                    <Table rowSelection={rowSelection} onRowClick={this.handleTableRowClick.bind(this)} pagination={{ pageSize: pageSize ,total:dataSource.length}} scroll={{ y: 240 }}
                           bodyStyle={{height: 400}} columns={columns} dataSource={dataSource}/>
                </div>
            </Modal>
        )
    }

    componentWillReceiveProps(nextProps) {
        if(nextProps.partId == this.props.partId){
            return;
        }
        const {partId,models} = nextProps;
        if(partId && !isNaN(parseInt(partId))){
            const model = models.getById(partId);
            if(model){
                const features = model.get('features');
                if (!features) {
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    getModel(props) {
        let modelId = props.partId;
        if(!modelId || isNaN(parseInt(modelId))){
            return null;
        }
        const {models} = props;
        const model = models.getById(modelId);
        return model;
    }

    handleTableRowClick(data){
        const {selectedRows} = this.state;
        let keys = [].concat(selectedRows);
        if(keys.indexOf(data.key) == -1){
            keys.push(data.key);
        }else{
            keys.splice(keys.indexOf(data.key),1);
        }
        this.setState({
            selectedRows: keys
        });
    }

    handleChangeValue(e){
        this.setState({
            featureValue:e.target.value
        });
    }

    handlerGetAllPoint(){
        this.setState({
            regionId:''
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
        const {onSelectPoints,onDisplay,onSelectRow} = this.props;
        const {selectedRows,selectedDimensions} = this.state;
        if(onSelectPoints){
            onSelectPoints(selectedRows);
        }
        if(onDisplay){
            onDisplay(false);
        }
        if(onSelectRow){
            let obj = null;
            if(selectedDimensions[0]){
                obj = {
                    id: selectedRows[0].key,
                    code: selectedRows[0].code
                };
            }
            onSelectRow(obj);
        }
    }

    handlerSelectPointsCancel(){
        if(this.props.onDisplay){
            this.props.onDisplay(false);
        }
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsForm,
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