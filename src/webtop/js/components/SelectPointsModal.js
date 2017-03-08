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
        let {lang,visible} = this.props;
        let {featureValue,selectedRows,partId,regionId} = this.state;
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

        let loopRegions = data => {
            if(!data){
                return [];
            }
            data.map((item) => {
                return <Option key={item.get('id')} value={item.get('id')}>{item.get('name')}</Option>;
            });
        };
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { y: 420 },
                bodyStyle: {height: 420},
                pagination: { pageSize: pageSize ,total:dataSource.length}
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
                        <Select value={regionId} allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion}
                                onChange={this.handlerSelectRegion.bind(this)}>{loopRegions(regions)}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={featureValue} onChange={this.handeChangeValue.bind(this)}/>
                    </li>
                </ul>

                <div className='v-select-point-content-div'>
                    <div className='v-left-part-tree'>
                        <PartsTree noShowLevel='region' partId={partId} regionId={regionId} onSelect={this.handleSelectedPartId.bind(this)}></PartsTree>
                    </div>
                    <div className='v-right-point-table'>
                        <Table onRowClick={this.handleTableRowClick.bind(this)} size="middle" rowClassName={this.settingRowStyle.bind(this)} {...tableParams}/>
                    </div>
                </div>
            </Modal>
        )
    }

    componentWillReceiveProps(nextProps){
        const {visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                selectedRows: []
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
                getModelDetailRequest({modelId:partId});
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
        if(part[0] == 'region'){
            this.setState({
                partId: undefined,
                regionId: part[1]
            });
        }
    }

    getModel() {
        let modelId = this.state.partId;
        if(!modelId){
            return null;
        }
        const {parts} = this.props;
        const model = parts.getById(modelId);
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

    handlerGetPoint(dimensions,regions,regionId){
        let dataSource = [];
        if(regionId){
            if (regions) {
                regions.forEach(region => {
                    if(regionId == region.get('id')){
                        let dimensionIdsOfRegion = region.get('dimensionIds');
                        dimensions.forEach(dimension => {
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                return;
                            }
                            let featureName = dimension.get('code');
                            let obj = {
                                name: featureName,
                                key: dimension.get('id')
                            };
                            dataSource.push(obj);
                        });
                    }
                });
            }
        }else{
            dimensions.forEach(dimension => {
                let featureName = dimension.get('code');
                let obj = {
                    name: featureName,
                    key: dimension.get('id')
                };
                dataSource.push(obj);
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
        'dimensions',
        'parts',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});