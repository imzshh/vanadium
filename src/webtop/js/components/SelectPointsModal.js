/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component} from 'react';
import {Row,Col,Select,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;
const Option = Select.Option;

import LoadingControl from 'LoadingControl';
import PartsTree from '../components/PartsTree';

class SelectPointsModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRows:[],
            selectedKeys: [],
            Visible:false,
            regionId:undefined,
            partId: props.partId,
            featureValue: '',
            dimensionId: '',
            dimensionName: '',
            isLoading: false
        }
    }

    render() {
        let {lang,visible,multiple,expandAllTree=true,isInvert} = this.props;
        let {featureValue,selectedRows,selectedKeys,partId,regionId,isLoading} = this.state;
        let dataSource = [],pageSize = 15,dimensions = [],regions = null;
        let model = this.getModel();
        if(model){
            dimensions = model.get('dimensions');
            regions = model.get('regions');
        }
        if(dimensions){
            dataSource = this.handlerGetPoint(dimensions,regions,regionId);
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
        const regionOptions = [];
        regions && regions.forEach(item => {
            regionOptions.push(<Option key={item.get('id')} value={item.get('id') + ''}>{item.get('name')}</Option>);
        });
        const rowSelection = {
            type: 'checkbox',
            selectedRowKeys: selectedKeys,
            onChange:(selectedKeys, selectedRows) => {
                this.setState({
                    selectedRows: selectedRows,
                    selectedKeys:selectedKeys
                });
            },
            selections: true
        };
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { y: 420 },
                bodyStyle: {height: 420},
                pagination: { pageSize: pageSize ,total:dataSource.length},
                locale: {emptyText: ''}
            };
        }
        return(
            <Modal maskClosable={false} title={lang.pointSelect} visible={visible} onOk={this.handlerSelectPointsOk.bind(this)}
                   okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                <ul className='v-top-tools'>
                    <li>
                        <Button style={{width:'100%'}} onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                    </li>
                    <li>
                        <Select value={regionId ? regionId + '' : undefined} allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion}
                                onChange={this.handlerSelectRegion.bind(this)}>{regionOptions}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={featureValue} 
                            onChange={this.handleChangeValue.bind(this)} onKeyDown={this.handleEnterDimensionQuery.bind(this)}/>
                    </li>
                </ul>

                <div className='v-select-point-content-div clearfix'>
                    <div className='v-left-part-tree'>
                        <PartsTree noShowLevel='region' defaultExpandAll={expandAllTree} partId={partId} regionId={regionId} onSelect={this.handleSelectedPartId.bind(this)}/>
                    </div>
                    {
                        isLoading ? <div className='v-right-point-table'>
                            <LoadingControl isLoading={isLoading} style={{marginTop: 200}}/>
                        </div> :
                        <div className='v-right-point-table'>
                            {
                                multiple ?
                                    <Table rowSelection={rowSelection} size="middle" {...tableParams}/>:
                                    <Table onRowClick={this.handleTableRowClick.bind(this)} size="middle" rowClassName={this.settingRowStyle.bind(this)} {...tableParams}/>
                            }
                        </div>
                    }
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedComponent = true;
        const {partId} = this.state;
        if(partId){
            const {parts,getModelDetailRequest} = this.props;
            const model = parts.getById(partId);
            const dimensions = model ? model.get('dimensions') : null;
            if (!dimensions || !dimensions.count()) {
                this.getDimensions(partId);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                selectedRows: [],
                selectedKeys: []
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {partId} = this.state;
        if(partId != nextState.partId && partId){
            const {parts,getModelDetailRequest} = this.props;
            const model = parts.getById(partId);
            const dimensions = model ? model.get('dimensions') : null;
            if (!dimensions || !dimensions.count()) {
                this.getDimensions(partId);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedComponent = false;
    }

    handleEnterDimensionQuery(e){
        if(e.keyCode == 13){
            const { parts } = this.props;
            const { partId } = this.state;
            let searchValue = e.target.value;
            searchValue = searchValue && searchValue.toUpperCase();
            if(searchValue){
                const part = parts && partId && parts.getById(partId);
                const dimensions = part && part.get('dimensions');
                const dimension = dimensions && dimensions.find(item => {
                    const code = item.get('code') && item.get('code').toUpperCase();
                    if(code && code.indexOf(searchValue) > -1){
                        return true;
                    }
                });
                if(dimension){
                    const dimensionId = dimension.get('id');
                    const {onSelectPoints,onSelect,multiple} = this.props;
                    if(multiple){
                        onSelect && onSelect([dimensionId]);
                        return false;
                    }
                    onSelectPoints && onSelectPoints(dimensionId);
                    onSelect && onSelect({
                        dimensionId,
                        dimensionName: dimension.get('code')
                    });
                }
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
        if(key && key.length){
            let part = key[0].split('_');
            if(part[0] == 'part'){
                this.setState({
                    partId: part[1],
                    regionId: undefined
                });
            }
            if(part[0] == 'region'){
                this.setState({
                    partId: undefined,
                    regionId: part[1]
                });
            }
        }else{
            this.setState({
                partId: undefined,
                regionId: undefined
            });
        }
    }

    getModel() {
        let modelId = this.state.partId;
        if(!modelId){
            return null;
        }
        const {parts} = this.props;
        return parts.getById(modelId);
    }

    handleTableRowClick(data){
        const {dimensionId} = this.state;
        let key = data.key;
        if(key == dimensionId){
            key = '';
        }
        this.setState({
            dimensionId: key,
            dimensionName: data.name
        });
    }

    handleChangeValue(e){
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

    handlerGetPoint(dimensions,regions,regionId){
        let dataSource = [];
        const dimensionIds = this.getDimensionInRegions(regions,regionId);
        dimensions.forEach(dimension => {
            let featureName = dimension.get('code');
            let obj = {
                name: featureName,
                key: dimension.get('id')
            };
            if(regionId){
                if(dimensionIds.length && dimensionIds.indexOf(dimension.get('id')) > -1){
                    dataSource.push(obj);
                }
            }else{
                dataSource.push(obj);
            }
        });
        return dataSource;
    }

    getDimensionInRegions(regions,regionId){
        const dimensionIds = [];
        regions && regions.forEach(region => {
            if(regionId == region.get('id')){
                let dimensionIdsOfRegion = region.get('dimensionIds');
                dimensionIdsOfRegion && dimensionIdsOfRegion.forEach(item => {
                    dimensionIds.push(item);
                });
            }
        });
        return dimensionIds;
    }

    handlerSelectPointsOk(){
        const {onSelectPoints,onSelect,multiple} = this.props;
        const {dimensionId,dimensionName,selectedKeys,selectedRows} = this.state;
        if(multiple){
            onSelect && onSelect(selectedKeys,selectedRows);
            return false;
        }
        onSelectPoints && onSelectPoints(dimensionId);
        onSelect && onSelect({
            dimensionId,
            dimensionName
        });
    }

    handlerSelectPointsCancel(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    getDimensions(partId){
        const { getModelDetailRequest } = this.props;
        this.setState({
            isLoading: true
        },() => {
            getModelDetailRequest({modelId:partId},() => {
                if(this.isMountedComponent){
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsModal,
    stateProps: [
        'lang',
        'appState',
        'dimensions',
        'parts',
        'regions'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});