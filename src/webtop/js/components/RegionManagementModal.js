/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal,Table} from 'antd';
import {editRegion,addRegion,deleteRegion} from '../apis/regionsManagementApi';
import SelectPointsForm from '../components/SelectPointsForm';

const createForm = Form.create;
const confirm = Modal.confirm;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;

class RegionManagementModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            regionManagementVisible:false,
            regionsCurrent:'',
            pointsVisible: false,
            monitoringCurrent:'',
            points: ''
        }
    }

    render(){
        let {lang,features,regions,partId} = this.props;
        let {points,regionsCurrent,pointsVisible} = this.state;
        let {regionList,pointList,regionName} = this.handlerGetRegionsAndPoints(regionsCurrent);
        if(points){
            pointList = points;
        }
        const { getFieldProps } = this.props.form;
        const loopRegionsList = data => data.map((item) => {
            return <MenuItem key={item.id} >{item.name}</MenuItem>;
        });
        const loopPoints = data => data.map((item) => {
            return <MenuItem key={item.key} >{item.name}</MenuItem>;
        });

        return(
            <Modal title={lang.regionManagement} visible={this.props.regionVisible} width='600px'
                   footer={[]} onCancel={this.handlerRegionManagementCancel.bind(this)}>
                <Form form={this.props.form} horizontal>
                    <div className="v-toolbar v-btn-list-padding ">
                        <Button type="primary" onClick={this.handlerAddRegion.bind(this)}>{lang.add}</Button>
                        <Button onClick={this.handlerDeleteRegion.bind(this)}>{lang.delete}</Button>
                    </div>
                    <Row type='flex' justify='start' style={{paddingLeft:'8px',paddingRight:'8px'}}>
                        <Col span='7'>
                            <Collapse defaultActiveKey={['1']}  >
                                <Panel header={lang.region} key="1">
                                    <Menu selectedKeys={[this.state.regionsCurrent]} style={{width:300}} onClick={this.handlerRegionsListSelect.bind(this)}>
                                        {loopRegionsList(regionList)}
                                    </Menu>
                                </Panel>
                            </Collapse>
                        </Col>
                        <Col span='17' >
                            <Row type='flex' justify='start'>
                                <Col span='3' offset='1'>
                                    {lang.regionName}
                                </Col>
                                <Col span='20'>
                                    <Input type='text' {...getFieldProps('regionName',{initialValue:regionName})}/>
                                </Col>
                            </Row>
                            <Row type='flex' justify='start' style={{marginTop:'5px'}}>
                                <Col span='3' offset='1'>
                                    {lang.monitoring}
                                </Col>
                                <Col span='14'>
                                    <Collapse defaultActiveKey={['1']}>
                                        <Panel header={lang.monitoringName} key="1">
                                            <div className='v-region-mgr-menu'>
                                                <Menu selectedKeys={[this.state.monitoringCurrent]} onClick={this.handlerMonitoringSelect.bind(this)}>
                                                    {loopPoints(pointList)}
                                                </Menu>
                                            </div>
                                        </Panel>
                                    </Collapse>
                                    <Button style={{marginTop:'5px'}} onClick={this.handlerSubmit.bind(this)}>{lang.save}</Button>
                                </Col>
                                <Col span='5' offset="1">
                                    <Row>
                                        <Button style={{width:'100%'}} onClick={this.handleAddPoint.bind(this)}>{lang.pointSelect}</Button>
                                        <SelectPointsForm pointsVisible={pointsVisible} lang={lang} onDisplay={this.handleDisplayModal.bind(this)}
                                                              partId={partId} onSelectPoints={this.handleSelectedPoints.bind(this)}/>
                                    </Row>
                                    <Row style={{marginTop:'5px'}}>
                                        <Button style={{width:'100%'}} onClick={this.handlerRemovePoint.bind(this)}>{lang.remove}</Button>
                                    </Row>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        )
    }

    handleSelectedPoints(selectedPoints){
        let {regionsCurrent,points} = this.state;
        let {pointList} = this.handlerGetRegionsAndPoints(regionsCurrent);
        if(points){
            pointList = points;
        }
        let list = [].concat(pointList);
        selectedPoints.forEach(item => {
            let index = this.handleGetPointsIndex(list,item.key);
            if(index === -1){
                list.push(item);
            }
        });
        this.setState({
            points: list
        });
    }

    handleAddPoint() {
        this.setState({
            pointsVisible:true
        });
    }

    handleDisplayModal(visible){
        this.setState({
            pointsVisible:visible
        });
    }

    handlerAddRegion(){
        this.setState({
            monitoringCurrent: '',
            regionsCurrent: '',
            points: ''
        });
    }

    handlerGetRegionsAndPoints(regionId){
        let {features,regions} = this.props;
        let regionList = [];
        let pointList = [];
        let regionName = '';
        if (features&&regions) {
            regions.forEach(region => {
                let regionObj = {
                    id:region.get('id'),
                    name:region.get('name')
                };
                regionList.push(regionObj);
                if(regionId == region.get('id')){
                    regionName = region.get('name');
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
                            let pointObj = {
                                name: featureName,
                                key: dimension.get('id')
                            };
                            pointList.push(pointObj);
                        });
                    });
                }
            });
        }
        return {
            regionList: regionList,
            pointList: pointList,
            regionName: regionName
        };
    }

    handlerSubmit(){
        let {partId,lang} = this.props;
        let {regionsCurrent,points} = this.state;
        let {pointList} = this.handlerGetRegionsAndPoints(regionsCurrent);
        let regionName = this.props.form.getFieldValue('regionName');
        if(points){
            pointList = points;
        }
        let dimensionIds = [];
        if(pointList){
            pointList.forEach(point => {
                dimensionIds.push(point.key);
            });
        }
        let options = {};
        if(!regionsCurrent){
            options = {
                region:{
                    modelId: partId,
                    code: regionName,
                    name: regionName,
                    description: '',
                    subRegions: [],
                    dimensionIds: dimensionIds
                }
            };
            addRegion(options).then(({response, body}) => {
                message.success(lang.addSuccessfully);
            }).then(() => {
                this.props.getModelDetailRequest({modelId:partId});
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            options = {
                regionId: regionsCurrent,
                region:{
                    id: regionsCurrent,
                    modelId: partId,
                    code: regionName,
                    name: regionName,
                    description: '',
                    subRegions: [],
                    dimensionIds: dimensionIds
                }
            };
            editRegion(options).then(({response, body}) => {
                message.success(lang.editSuccessfully);
            }).then(() => {
                this.props.getModelDetailRequest({modelId:partId});
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handlerRemovePoint(){
        let {monitoringCurrent,regionsCurrent,points} = this.state;
        let {pointList} = this.handlerGetRegionsAndPoints(regionsCurrent);
        if(points){
            pointList = points;
        }
        let exitPoints = [].concat(pointList);
        if(monitoringCurrent){
            let index = this.handleGetPointsIndex(exitPoints,monitoringCurrent);
            if(index !== -1){
                exitPoints.splice(index,1);
                this.setState({
                    points: exitPoints
                });
            }
        }
    }

    handleGetPointsIndex(points,key){
        let len = points.length,i = 0;
        for(i;i < len;i++ ){
            if(points[i].key == key) {
                return i;
            }
        }
        return -1;
    }

    handlerDeleteRegion(){
        let {lang} = this.props;
        let regionId = this.state.regionsCurrent;
        if(regionId){
            confirm({
                title: lang.confirmDeleteRegion,
                onOk: () => {
                    deleteRegion(regionId).then(({response, body}) => {
                        message.success(lang.deletedSuccessfully);
                    }).then(() => {
                        let {partId} = this.props;
                        this.props.getModelDetailRequest({modelId:partId});
                    }).catch(err => {
                        this.props.setError(err);
                    });
                },
                onCancel() {}
            });
        }else{
            message.error(lang.selectDeleteObject);
        }
    }

    handlerRegionManagementCancel(){
        this.props.onDisplay(false);
    }

    handlerRegionsListSelect(e){
        this.setState({
            points: '',
            regionsCurrent: e.key
        });
    }

    handlerMonitoringSelect(e){
        this.setState({
            monitoringCurrent:e.key
        });
    }
}
RegionManagementModal = createForm()(RegionManagementModal);
export default reduxUtility.connectComponent({
    component: RegionManagementModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});