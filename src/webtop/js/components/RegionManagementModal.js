/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal} from 'antd';
import {editRegion,addRegion,deleteRegion} from '../apis/regionsApi';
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
            regionsCurrent:null,
            pointsVisible: false,
            regionList: [],
            pointList: [],
            regionName: null,
            monitoringCurrent:null,
            points: null,
            dimensionObj: {}
        };
    }

    render(){
        let {lang,partId,regionVisible} = this.props;
        let {points,regionsCurrent,monitoringCurrent,pointsVisible,regionList,pointList,regionName} = this.state;
        if(points){
            pointList = points;
        }
        const loopRegionsList = data => data.map((item) => {
            return <MenuItem key={item.id} >{item.name}</MenuItem>;
        });
        const loopPoints = data => data.map((item) => {
            return <MenuItem key={item.key} >{item.name}</MenuItem>;
        });

        return(
            <Modal maskClosable={false} title={lang.regionManagement} visible={regionVisible} width='600px'
                   footer={[]} onCancel={this.handlerRegionManagementCancel.bind(this)}>
                <Form horizontal>
                    <div className="v-toolbar v-btn-list-padding ">
                        <Button type="primary" onClick={this.handlerAddRegion.bind(this)}>{lang.add}</Button>
                        <Button onClick={this.handlerDeleteRegion.bind(this)}>{lang.delete}</Button>
                    </div>
                    <Row type='flex' justify='start' style={{paddingLeft:'8px',paddingRight:'8px'}}>
                        <Col span='7'>
                            <Collapse defaultActiveKey={['1']}  >
                                <Panel header={lang.region} key="1">
                                    <Menu selectedKeys={[regionsCurrent]} style={{width:300}} onClick={this.handlerRegionsListSelect.bind(this)}>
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
                                    <Input type='text' value={regionName} onChange={this.handleRegionNameChange.bind(this)}/>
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
                                                <Menu selectedKeys={[monitoringCurrent]} onClick={this.handlerMonitoringSelect.bind(this)}>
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
                                        <SelectPointsForm visible={pointsVisible} onShowModal={this.handleDisplayModal.bind(this)}
                                                              partId={partId} onSelect={this.handleSelectedPoints.bind(this)}/>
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

    componentWillMount(){
        const {dimensions} = this.props;
        this.getDimensionData(dimensions);
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.handlerGetRegionsAndPoints();
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.dimensions !== this.props.dimensions){
            this.getDimensionData(nextProps.dimensions);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const isUpadte = nextState.regionsCurrent != this.state.regionsCurrent ||
            nextProps.dimensions != this.props.dimensions ||
            nextProps.regions != this.props.regions;
        if(isUpadte){
            this.handlerGetRegionsAndPoints();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectedPoints(selectedKeys,selectedPoints){
        let {points,pointList} = this.state;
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

    handleRegionNameChange(e){
        this.setState({
            regionName: e.target.value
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

    handlerGetRegionsAndPoints(){
        const {regionsCurrent,dimensionObj} = this.state;
        const {dimensions,regions} = this.props;
        let regionList = [];
        let pointList = [];
        let regionName = '';
        if (dimensions&&regions) {
            regions.forEach(region => {
                let regionObj = {
                    id:region.get('id'),
                    name:region.get('name')
                };
                regionList.push(regionObj);
                if(regionsCurrent == region.get('id')){
                    regionName = region.get('name');
                    let dimensionIdsOfRegion = region.get('dimensionIds');
                    dimensionIdsOfRegion && dimensionIdsOfRegion.forEach(dimensionId => {
                        const currentDimension = dimensionObj['dimension_'+dimensionId];
                        if (currentDimension) {
                            let featureName = currentDimension.code;
                            let pointObj = {
                                name: featureName,
                                key: dimensionId
                            };
                            pointList.push(pointObj);
                        }
                    });
                }
            });
        }
        this.setState({
            regionList: regionList,
            pointList: pointList,
            regionName: regionName
        });
    }

    getDimensionData(dimensions){
        const dimensionObj = {};
        dimensions && dimensions.forEach(item => {
            dimensionObj['dimension_'+item.get('id')] = {
                code: item.get('code')
            };
        });
        this.setState({
            dimensionObj: dimensionObj
        });
    }

    handlerSubmit(){
        let {partId,lang} = this.props;
        let {regionsCurrent,points,pointList,regionName} = this.state;
        if(points){
            pointList = points;
        }
        let dimensionIds = [];
        if(pointList){
            pointList.forEach(point => {
                dimensionIds.push(point.key);
            });
        }
        let region = {
            modelId: partId,
            code: regionName,
            name: regionName,
            description: '',
            subRegions: [],
            dimensionIds: dimensionIds
        };
        if(!regionsCurrent){
            addRegion({region: region}).then(({response, body}) => {
                if(this.isMountedFlag){
                    message.success(lang.addSuccessfully);
                    this.setState({
                        regionsCurrent: body.region.id + ''
                    },()=>{
                        this.props.getModelDetailRequest({modelId:partId});
                    });
                }
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            region.id = regionsCurrent;
            editRegion({region: region,regionId: regionsCurrent}).then(({response, body}) => {
                message.success(lang.editSuccessfully);
            }).then(() => {
                this.props.getModelDetailRequest({modelId:partId});
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handlerRemovePoint(){
        let {monitoringCurrent,points,pointList} = this.state;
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
                        if(this.isMountedFlag){
                            message.success(lang.deletedSuccessfully);
                            this.setState({
                                regionsCurrent:null,
                                monitoringCurrent:null,
                            },() => {
                                let {partId} = this.props;
                                this.props.getModelDetailRequest({modelId:partId});
                            });
                        }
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
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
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