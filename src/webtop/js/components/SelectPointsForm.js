/**
 * Created by benyue.liu on 2016/5/17.
 */
import React, {Component} from 'react';
import {Row,Col,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;

class SelectPointsForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRows:[],
            Visible:false,
            regionId:''
        }
    }

    render() {
        let {lang} = this.props;
        let dataSource = [];
        let model = this.getModel(this.props);
        let features = [];
        let regions = [];
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        if(features){
            dataSource = this.handlerGetPoint(this.state.regionId);
        }
        let loopRegions = data => data.map((item) => {
            return <Menu.Item key={item.get('id')}>{item.get('name')}</Menu.Item>;
        });
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        let self = this;
        const rowSelection = {
            onChange(selectedRowKeys, selectedRows) {
                self.setState({
                    selectedRows:selectedRows
                });
            }
        };
        return(
            <Row>
                <Button type="primary" style={{width:'7.5em',marginLeft:'1em'}} onClick={this.handlerAddPoint.bind(this)}>{lang.pointSelect}</Button>
                <Modal title={lang.pointSelect} visible={this.state.Visible} onOk={this.handlerSelectPointsOk.bind(this)}
                       okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                    <Row type='flex' justify='start'>
                        <Col span='5'>
                            <Button onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                        </Col>
                        <Col span='5'>
                            <Menu mode="horizontal" onClick={this.handlerSelectRegion.bind(this)}>
                                <SubMenu title={lang.pointRegion}>
                                    {loopRegions(regions)}
                                </SubMenu>
                            </Menu>
                        </Col>
                        <Col span='10'>
                            <Row>
                                <Col span='8'><Button>{lang.query}</Button></Col>
                                <Col span='14'><Input type='text'/></Col>
                            </Row>
                        </Col>
                    </Row>
                    <Table useFixedHeader rowSelection={rowSelection} columns={columns} dataSource={dataSource}/>
                </Modal>
            </Row>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            const regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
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

    handlerGetAllPoint(){
        this.setState({
            regionId:''
        });
    }

    handlerSelectRegion(e){
        this.setState({
            regionId:e.key
        });
    }

    handlerGetPoint(regionId){
        let {features,regions} = this.props;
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


    handlerAddPoint(){
        this.setState({
            Visible:true
        });
    }

    handlerSelectPointsOk(){
        let selectedRows = this.state.selectedRows;
        this.props.onSelectPoints(selectedRows);
        this.setState({
            Visible:false
        });
    }

    handlerSelectPointsCancel(){
        this.setState({
            Visible:false
        });
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsForm,
    stateProps: [
        'lang',
        'appState',
        'features',
        'models',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});