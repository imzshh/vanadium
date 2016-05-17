/**
 * Created by benyue.liu on 2016/5/17.
 */
import React, {Component} from 'react';
import {Row,Col,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;

class SelectPointsForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            Visible:false,
            regionId:''
        }
    }

    render() {
        let {lang,regions,features} = this.props;
        let dataSource = [];
        if(features){
            dataSource = this.handlerGetPoint(this.state.regionId);
        }
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1 }
        };
        let loopRegions = data => data.map((item) => {
            return <Menu.Item key={item.get('id')}>{item.get('name')}</Menu.Item>;
        });
        const columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        }];
        const rowSelection = {
            onChange(selectedRowKeys, selectedRows) {
                console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
            },
            onSelect(record, selected, selectedRows) {
                console.log(record, selected, selectedRows);
            },
            onSelectAll(selected, selectedRows, changeRows) {
                console.log(selected, selectedRows, changeRows);
            }
        };
        return(
            <Row>
                <Button type="primary" style={{width:'7.5em',marginLeft:'1em'}} onClick={this.handlerAddPoint.bind(this)}>{lang.addMonitoring}</Button>
                <Modal title={lang.pointSelect} visible={this.state.Visible} onOk={this.handlerSelectPointsOk.bind(this)}
                       okText='选择' onCancel={this.handlerSelectPointsCancel.bind(this)}>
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
                                <Col span='6'>{lang.query}</Col>
                                <Col span='14'><Input type='text'/></Col>
                            </Row>
                        </Col>
                    </Row>
                    <Table useFixedHeader rowSelection={rowSelection} columns={columns} dataSource={dataSource}/>
                </Modal>
            </Row>
        )
    }

    handlerGetAllPoint(){
        this.setState({
            regionId:''
        });
    }

    handlerSelectRegion(e){
        console.log(e.key);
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
module.exports = SelectPointsForm;