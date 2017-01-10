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
            selectedRows: [],
            selectedKeys:[],
            Visible:false,
            regionId:'',
            featureValue: ''
        }
    }

    render() {
        let {lang,visible,radio} = this.props;
        let {featureValue,selectedKeys,regionId} = this.state;
        let dataSource = [],pageSize = 15,dimensions = [],regions = [];
        let model = this.getModel(this.props);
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

        let loopRegions = data => data.map((item) => {
            return <Option key={item.get('id')} value={item.get('id') + ''}>{item.get('name')}</Option>;
        });
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        const rowSelection = {
            type: radio ? 'radio' : 'checkbox',
            selectedRowKeys: selectedKeys,
            onChange:(selectedKeys, selectedRows) => {
                this.setState({
                    selectedRows: selectedRows,
                    selectedKeys:selectedKeys
                });
            }
        };
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                pagination:{ pageSize: pageSize ,total:dataSource.length},
                scroll: { y: 300},
                bodyStyle: {height: 300}
            };
        }
        return(
            <Modal title={lang.pointSelect} visible={visible} onOk={this.handlerSelectPointsOk.bind(this)}
                   okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                <ul className='v-top-tools'>
                    <li>
                        <Button style={{width:'100%'}} onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                    </li>
                    <li>
                        <Select allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion}
                                onChange={this.handlerSelectRegion.bind(this)}>{regions ? loopRegions(regions) : []}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={featureValue} onChange={this.handleChangeValue.bind(this)}/>
                    </li>
                </ul>
                <div className='v-table-no-border-bottom'>
                    <Table rowSelection={rowSelection} {...tableParams} size="middle" style={{height:390}}/>
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.initDimensionsList(this.props);
    }

    componentWillReceiveProps(nextProps) {
        const {visible,value} = nextProps;
        if(visible != this.props.visible && visible){
            if(value && value != this.props.value){
                const selectedData = this.trimDimensions(value);
                this.setState({
                    selectedRows: selectedData.dimensions || [],
                    selectedKeys:selectedData.dimensionIds || [],
                });
            }else if(!value){
                this.setState({
                    selectedRows: [],
                    selectedKeys: [],
                });
            }
        }
        if(nextProps.partId != this.props.partId){
            this.initDimensionsList(nextProps);
        }
    }

    initDimensionsList(nowProps){
        const {partGroups,parts,partId,models} = nowProps;
        const {listPartsRequest,getModelDetailRequest} = this.props;
        if(partGroups || parts){
            if(partId){
                const model = models.getById(partId);
                if(model){
                    const dimensions = model.get('dimensions');
                    if (!dimensions) {
                        getModelDetailRequest({modelId:partId});
                    }
                }
            }
        }else{
            listPartsRequest();
        }
    }

    trimDimensions(list){
        if(!list || !list.length){
            return {};
        }
        let dimensionIds = [],dimensions = [];
        list.forEach(item => {
            if(item.id || item.id === 0){
                dimensionIds.push(item.id);
                dimensions.push({key:item.id,name: item.name})
            }
        });
        return {dimensionIds,dimensions};
    }

    getModel(props) {
        let modelId = props.partId;
        if(!modelId){
            return null;
        }
        const {models} = props;
        const model = models.getById(modelId);
        return model;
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
            regionId: key ? parseInt(key,10) : key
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
                                key: dimension.get('id'),
                                tolerances: dimension.get('tolerances')
                            };
                            dataSource.push(obj);
                        });
                    }
                });
            }
        }else{
            if(dimensions){
                dimensions.forEach(dimension => {
                    let featureName = dimension.get('code');
                    let obj = {
                        name: featureName,
                        key: dimension.get('id'),
                        tolerances: dimension.get('tolerances')
                    };
                    dataSource.push(obj);
                });
            }
        }
        return dataSource;
    }

    handlerSelectPointsOk(){
        const {onShowModal,onSelectRow,onSelect} = this.props;
        const {selectedKeys,selectedRows} = this.state;
        if(onSelect){
            onSelect(selectedKeys,selectedRows);
        }
        if(onShowModal){
            onShowModal(false);
        }
        if(onSelectRow){
            let obj = null;
            if(selectedRows[0]){
                obj = {
                    id: selectedRows[0].key,
                    code: selectedRows[0].name
                };
            }
            onSelectRow(obj);
        }
    }

    handlerSelectPointsCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsForm,
    stateProps: [
        'lang',
        'appState',
        'dimensions',
        'models',
        'partGroups',
        'parts',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listPartsRequest'
    ]
});