/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Select,Menu,Collapse,message,Modal,Switch,Table} from 'antd';
import {editMonitoring,addMonitoring,deleteMonitoring} from '../apis/monitoringManagementApi';
import {listRegions,editRegion,addRegion,deleteRegion} from '../apis/regionsManagementApi';
import {mvDevice,addDevice} from '../apis/devicesApi';
import {getModelDetail,listDeletedFeatures,recoverFeature} from '../apis/modelApi';
import SelectPointsForm from '../components/SelectPointsForm';

const createForm = Form.create;
const confirm = Modal.confirm;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Option = Select.Option;
const Panel = Collapse.Panel;

class NewFunctionSizeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            addVisible:false
        }
    }

    render(){
        let {lang} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1 }
        };
        const formNumLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 10,offset:1 }
        };
        let cpkLower = getFieldProps('CpkLower',{
            initialValue:''
    });
        let cpkUpper = getFieldProps('CpkUpper',{
            initialValue:''
        });
        let cpLower = getFieldProps('CpLower',{
            initialValue:''
        });
        let cpUpper = getFieldProps('CpUpper',{
            initialValue:''
        });
        let description = getFieldProps('description',{
            initialValue:''
        });
        let name = getFieldProps('name',{
            initialValue:''
        });
        let rejectLower = getFieldProps('RejectLower',{
            initialValue:''
        });
        let rejectUpper = getFieldProps('RejectUpper',{
            initialValue:''
        });
        let specLower = getFieldProps('SpecLower',{
            initialValue:''
        });
        let specUpper = getFieldProps('SpecUpper',{
            initialValue:''
        });
        let sixSigmaLower = getFieldProps('SixSigmaLower',{
            initialValue:''
        });
        let sixSigmaUpper = getFieldProps('SixSigmaUpper',{
            initialValue:''
        });
        let trendLower = getFieldProps('TrendLower',{
            initialValue:''
        });
        let trendUpper = getFieldProps('TrendUpper',{
            initialValue:''
        });
        return(
            <Row>
                <Button type="primary" onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                <Modal title={lang.newFunctionSize} visible={this.state.addVisible}
                       onOk={this.handlerNewFunctionSizeOk.bind(this)} onCancel={this.handlerNewFunctionSizCancel.bind(this)}>
                    <Form form={this.props.form} horizontal>
                        <Collapse defaultActiveKey={['1','2','3']}  >
                            <Panel header={lang.basicInfo} key="1" >
                                <FormItem {...formItemLayout} label={lang.monitoringName}>
                                    <Input type="text" {...name}/>
                                </FormItem>
                                <FormItem {...formItemLayout} label={lang.formula}>
                                    <Col span='21'>
                                        <Input type="textarea" disabled={true}/>
                                    </Col>
                                    <Col span='2' offset='1'>
                                        <Button type="primary" style={{height:'2em'}} onClick={this.handlerEditEquation.bind(this)}>{lang.edit}</Button>
                                    </Col>
                                </FormItem>
                            </Panel>
                            <Panel header={lang.productionTrendSet} key="2">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                            <Input type="number" {...trendUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                            <Input type="number" {...specUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                            <Input type="number" {...rejectUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                            <Input type="number" {...trendLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                                            <Input type="number" {...specLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                            <Input type="number" {...rejectLower}/>
                                        </FormItem>
                                    </Col>
                                </Row>
                            </Panel>
                            <Panel header={lang.technologyTrendSet} key="3">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                            <Input type="number" {...cpUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                            <Input type="number" {...cpkUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                            <Input type="number" {...sixSigmaUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                            <Input type="number" {...cpLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                            <Input type="number" {...cpkLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                            <Input type="number" {...sixSigmaLower}/>
                                        </FormItem>
                                    </Col>
                                </Row>
                            </Panel>
                        </Collapse>
                        <Row style={{marginTop:'1em'}}>
                            <FormItem {...formItemLayout} label={lang.monitoringLevel}>
                                <Select  />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.description}>
                                <Input type="text" {...description}/>
                            </FormItem>
                        </Row>
                    </Form>
                </Modal>
            </Row>
        )
    }

    handlerEditEquation(){

    }

    handlerNewFunctionSizeClick(){
        this.setState({
            addVisible:true
        });
    }

    handlerSubmit(obj){
        let {partId} = this.props;
        let options = {
            feature:{
                modelId: partId,
                code:obj.name,
                name:obj.name,
                description:obj.description,
                dimensions:[{
                    code:obj.name,
                    name:obj.name,
                    description:obj.description,
                    tolerances:[{
                        dimensionId:0,
                        code:'CpkLower',
                        name:'CpkLower',
                        value:obj.CpkLower
                    },{
                        dimensionId:0,
                        code:'CpkUpper',
                        name:'CpkUpper',
                        value:obj.CpkUpper
                    },{
                        dimensionId:0,
                        code:'CpLower',
                        name:'CpLower',
                        value:obj.CpLower
                    },{
                        dimensionId:0,
                        code:'CpUpper',
                        name:'CpUpper',
                        value:obj.CpUpper
                    },{
                        dimensionId:0,
                        code:'RejectLower',
                        name:'RejectLower',
                        value:obj.RejectLower
                    },{
                        dimensionId:0,
                        code:'RejectUpper',
                        name:'RejectUpper',
                        value:obj.RejectUpper
                    },{
                        dimensionId:0,
                        code:'SpecLower',
                        name:'SpecLower',
                        value:obj.SpecLower
                    },{
                        dimensionId:0,
                        code:'SpecUpper',
                        name:'SpecUpper',
                        value:obj.SpecUpper
                    },{
                        dimensionId:0,
                        code:'SixSigmaLower',
                        name:'SixSigmaLower',
                        value:obj.SixSigmaLower
                    },{
                        dimensionId:0,
                        code:'SixSigmaUpper',
                        name:'SixSigmaUpper',
                        value:obj.SixSigmaUpper
                    },{
                        dimensionId:0,
                        code:'TrendLower',
                        name:'TrendLower',
                        value:obj.TrendLower
                    },{
                        dimensionId:0,
                        code:'TrendUpper',
                        name:'TrendUpper',
                        value:obj.TrendUpper
                    }]
                }]
            }
        };
        addMonitoring(options).then(({response,body}) => {
            message.success('添加成功');
        }).then(() => {
            this.setState({
                addVisible:false
            });
        }).catch(err =>{
            this.props.setError(err);
        });
    }
    handlerNewFunctionSizeOk(){
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handlerSubmit(values);
        });
    }

    handlerNewFunctionSizCancel(){
        this.setState({
            addVisible:false
        });
    }
}

NewFunctionSizeForm = createForm()(NewFunctionSizeForm);

class EditFunctionSizeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            editVisible:false
        }
    }

    render(){
        let {lang,feature} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 3 },
            wrapperCol: { span: 16,offset:1 }
        };
        const formNumLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 10,offset:1 }
        };
        let cpkLower = getFieldProps('CpkLower',{
            initialValue:feature.CpkLower
        });
        let cpkUpper = getFieldProps('CpkUpper',{
            initialValue:feature.CpkUpper
        });
        let cpLower = getFieldProps('CpLower',{
            initialValue:feature.CpLower
        });
        let cpUpper = getFieldProps('CpUpper',{
            initialValue:feature.CpUpper
        });
        let description = getFieldProps('description',{
            initialValue:feature.description
        });
        let rejectLower = getFieldProps('RejectLower',{
            initialValue:feature.RejectLower
        });
        let rejectUpper = getFieldProps('RejectUpper',{
            initialValue:feature.RejectUpper
        });
        let specLower = getFieldProps('SpecLower',{
            initialValue:feature.SpecLower
        });
        let specUpper = getFieldProps('SpecUpper',{
            initialValue:feature.SpecUpper
        });
        let sixSigmaLower = getFieldProps('SixSigmaLower',{
            initialValue:feature.SixSigmaLower
        });
        let sixSigmaUpper = getFieldProps('SixSigmaUpper',{
            initialValue:feature.SixSigmaUpper
        });
        let trendLower = getFieldProps('TrendLower',{
            initialValue:feature.TrendLower
        });
        let trendUpper = getFieldProps('TrendUpper',{
            initialValue:feature.TrendUpper
        });

        return(
            <Row>
                <Button onClick={this.handlerClick.bind(this)}>{lang.edit}</Button>
                <Modal title={lang.newFunctionSize} visible={this.state.editVisible}
                       onOk={this.handlerOk.bind(this)} onCancel={this.handlerCancel.bind(this)}>
                    <Form form={this.props.form} horizontal>
                        <Collapse defaultActiveKey={['1','2']}  >
                            <Panel header={lang.productionTrendSet} key="1">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                            <Input type="number" {...trendUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                            <Input type="number" {...specUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                            <Input type="number" {...rejectUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                            <Input type="number" {...trendLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                                            <Input type="number" {...specLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                            <Input type="number" {...rejectLower}/>
                                        </FormItem>
                                    </Col>
                                </Row>
                            </Panel>
                            <Panel header={lang.technologyTrendSet} key="2">
                                <Row>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                            <Input type="number" {...cpUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                            <Input type="number" {...cpkUpper}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                            <Input type="number" {...sixSigmaUpper}/>
                                        </FormItem>
                                    </Col>
                                    <Col span='12'>
                                        <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                            <Input type="number" {...cpLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                            <Input type="number" {...cpkLower}/>
                                        </FormItem>
                                        <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                            <Input type="number" {...sixSigmaLower}/>
                                        </FormItem>
                                    </Col>
                                </Row>
                            </Panel>
                        </Collapse>
                        <Row style={{marginTop:'1em'}}>
                            <FormItem {...formItemLayout} label={lang.monitoringLevel}>
                                <Select  />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.description}>
                                <Input type="text" {...description}/>
                            </FormItem>
                        </Row>
                    </Form>
                </Modal>
            </Row>
        )
    }

    handlerClick(){
        let {feature} = this.props;
        if(feature.key){
            this.setState({
                editVisible:true
            });
        }
    }
    handlerSubmit(obj){
        let {partId,feature,lang} = this.props;
        let featureId = feature.key;
        let options = {
            featureId: featureId,
            feature:{
                id: featureId,
                modelId: partId,
                code:feature.parentCode,
                name:feature.parentCode,
                description:obj.description,
                dimensions:[{
                    id:featureId,
                    code:feature.childrenCode,
                    name:feature.childrenCode,
                    description:obj.description,
                    tolerances:[{
                        dimensionId:0,
                        code:'CpkLower',
                        name:'CpkLower',
                        value:obj.CpkLower
                    },{
                        dimensionId:0,
                        code:'CpkUpper',
                        name:'CpkUpper',
                        value:obj.CpkUpper
                    },{
                        dimensionId:0,
                        code:'CpLower',
                        name:'CpLower',
                        value:obj.CpLower
                    },{
                        dimensionId:0,
                        code:'CpUpper',
                        name:'CpUpper',
                        value:obj.CpUpper
                    },{
                        dimensionId:0,
                        code:'RejectLower',
                        name:'RejectLower',
                        value:obj.RejectLower
                    },{
                        dimensionId:0,
                        code:'RejectUpper',
                        name:'RejectUpper',
                        value:obj.RejectUpper
                    },{
                        dimensionId:0,
                        code:'SpecLower',
                        name:'SpecLower',
                        value:obj.SpecLower
                    },{
                        dimensionId:0,
                        code:'SpecUpper',
                        name:'SpecUpper',
                        value:obj.SpecUpper
                    },{
                        dimensionId:0,
                        code:'SixSigmaLower',
                        name:'SixSigmaLower',
                        value:obj.SixSigmaLower
                    },{
                        dimensionId:0,
                        code:'SixSigmaUpper',
                        name:'SixSigmaUpper',
                        value:obj.SixSigmaUpper
                    },{
                        dimensionId:0,
                        code:'TrendLower',
                        name:'TrendLower',
                        value:obj.TrendLower
                    },{
                        dimensionId:0,
                        code:'TrendUpper',
                        name:'TrendUpper',
                        value:obj.TrendUpper
                    },{
                        dimensionId:0,
                        code:'Nominal',
                        name:'Nominal',
                        value:feature.Nominal
                    }]
                }]
            }
        };
        editMonitoring(featureId,options).then(({response,body}) => {
            let successMessage = lang.editSuccessfully;
            message.success(successMessage);
        }).then(() => {
            this.setState({
                editVisible:false
            });
        }).catch(err =>{
            this.props.setError(err);
        });
    }

    handlerOk(){
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handlerSubmit(values);
        });
    }

    handlerCancel(){
        this.setState({
            editVisible:false
        });
    }
}

EditFunctionSizeForm = createForm()(EditFunctionSizeForm);

class MonitoringManagementList extends Component {

    constructor(props){
        super(props);
        this.state = {
            feature:[]
        }
    }

    render(){
        let {lang,features,setError,partId,regionId,regions} = this.props;
        let dataSource = [];
        if (features&&regions) {
            dataSource = [];
            regions.forEach(region => {
                if (regionId && region.get('id') != regionId) {
                    return;
                }
                let dimensionIdsOfRegion = region.get('dimensionIds');
                features.forEach(feature => {
                    let dimensions = feature.get('dimensions');
                    dimensions.forEach(dimension => {
                        if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                            return;
                        }
                        let obj = this.handleInteData(feature,dimension);
                        dataSource.push(obj);
                    });
                });
            });
        }

        if(!regionId&&features){
            dataSource = [];
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let obj = this.handleInteData(feature,dimension);
                    dataSource.push(obj);
                });
            });
        }
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name',
            width:120
        },{
            title:lang.description,
            dataIndex:'description',
            width:180
        },{
            title:lang.theoreticalValue,
            dataIndex:'Nominal',
            width:100
        },{
            title:lang.trendUpperLimit,
            dataIndex:'TrendUpper',
            width:80
        },{
            title:lang.trendLowerLimit,
            dataIndex:'TrendLower',
            width:80
        },{
            title:lang.specUpperLimit,
            dataIndex:'SpecUpper',
            width:80
        },{
            title:lang.specLowerLimit,
            dataIndex:'SpecLower',
            width:80
        },{
            title:lang.rejectUpperLimit,
            dataIndex:'RejectUpper',
            width:90
        },{
            title:lang.rejectLowerLimit,
            dataIndex:'RejectLower',
            width:90
        },{
            title:lang.cpUpperLimit,
            dataIndex:'CpUpper',
            width:80
        },{
            title:lang.cpLowerLimit,
            dataIndex:'CpLower',
            width:80
        },{
            title:lang.cpkUpperLimit,
            dataIndex:'CpkUpper',
            width:80
        },{
            title:lang.cpkLowerLimit,
            dataIndex:'CpkLower',
            width:80
        },{
            title:lang.sixUpperLimit,
            dataIndex:'SixSigmaUpper',
            width:80
        },{
            title:lang.sixLowerLimit,
            dataIndex:'SixSigmaLower',
            width:80
        },{
            title:lang.monitoringLevel,
            dataIndex:'monitoringLevel'
        }];

        return(
            <Row>
                <ButtonNav lang={lang} partId={partId} setError={setError} getModelDetailRequest={this.props.getModelDetailRequest} features={features} regions={regions} feature={this.state.feature}/>
                <Row style={{marginTop:'1em',marginRight:'1em'}}>
                    <Table dataSource={dataSource} onRowClick={this.handlerRowClick.bind(this)} useFixedHeader columns={columns} size='middle' pagination={false} bordered />
                </Row>
            </Row>
        )
    }

    handleInteData(feature,dimension){
        let featureName = feature.get('name');
        if(dimension.get('code')){
            featureName = feature.get('name') + '[' + dimension.get('code') + ']';
        }
        let obj = {
            monitoringLevel: '',
            description: dimension.get('description'),
            name: featureName,
            key: dimension.get('id'),
            parentCode:feature.get('code'),
            childrenCode:dimension.get('code')
        };
        let tolerances = dimension.get('tolerances');
        tolerances.forEach(tolerance => {
            if(tolerance.get('value')){
                obj[tolerance.get('name')] = tolerance.get('value');
            }else{
                obj[tolerance.get('name')] = '';
            }
        });
        return obj;
    }

    handlerRowClick(data,index){
        this.setState({
            feature:data
        });
        console.log(data);
        console.log(index);
    }
}

class RegionManagementForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            regionManagementVisible:false,
            regionsCurrent:'',
            monitoringCurrent:'',
            points: ''
        }
    }

    render(){
        let {lang,features,regions} = this.props;
        let {points,regionsCurrent} = this.state;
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
            <Row>
                <Button onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                <Modal title={lang.regionManagement} visible={this.state.regionManagementVisible} width='80em'
                       footer={[]} onCancel={this.handlerRegionManagementCancel.bind(this)}>
                    <Form form={this.props.form} horizontal>
                        <Row type='flex' justify='start'>
                            <Col span='3'>
                                <Button type="primary" onClick={this.handlerAddRegion.bind(this)}>{lang.add}</Button>
                            </Col>
                            <Col span='3'>
                                <Button type="primary" onClick={this.handlerDeleteRegion.bind(this)}>{lang.delete}</Button>
                            </Col>
                        </Row>
                        <Row type='flex' justify='start' style={{marginTop:'1em'}}>
                            <Col span='8'>
                                <Collapse defaultActiveKey={['1']}  >
                                    <Panel header={lang.region} key="1">
                                        <Menu selectedKeys={[this.state.regionsCurrent]} style={{width:500}} onClick={this.handlerRegionsListSelect.bind(this)}>
                                            {loopRegionsList(regionList)}
                                        </Menu>
                                    </Panel>
                                </Collapse>
                            </Col>
                            <Col span='16' >
                                <Row type='flex' justify='start'>
                                    <Col span='2' offset='1'>
                                        {lang.regionName}
                                    </Col>
                                    <Col span='21'>
                                        <Input type='text' {...getFieldProps('regionName',{initialValue:regionName})}/>
                                    </Col>
                                </Row>
                                <Row type='flex' justify='start' style={{marginTop:'1em'}}>
                                    <Col span='2' offset='1'>
                                        {lang.monitoring}
                                    </Col>
                                    <Col span='17'>
                                        <Collapse defaultActiveKey={['1']}>
                                            <Panel header={lang.monitoringName} key="1">
                                                <Menu selectedKeys={[this.state.monitoringCurrent]} style={{width:500}} onClick={this.handlerMonitoringSelect.bind(this)}>
                                                    {loopPoints(pointList)}
                                                </Menu>
                                            </Panel>
                                        </Collapse>
                                        <Button type="primary" style={{marginTop:'1em'}} onClick={this.handlerSubmit.bind(this)}>{lang.save}</Button>
                                    </Col>
                                    <Col span='4'>
                                        <Row>
                                            <SelectPointsForm lang={lang} features={features} regions={regions} onSelectPoints={this.handleSelectedPoints.bind(this)}/>
                                        </Row>
                                        <Row style={{marginTop:'1em'}}>
                                            <Button type="primary" style={{width:'7.5em',marginLeft:'1em'}} onClick={this.handlerRemovePoint.bind(this)}>{lang.remove}</Button>
                                        </Row>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                    </Form>
                </Modal>
            </Row>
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
        let {monitoringCurrent,regionsCurrent} = this.state;
        let {pointList} = this.handlerGetRegionsAndPoints(regionsCurrent);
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

    handlerRegionManagementClick(){
        this.setState({
            regionManagementVisible:true
        });
    }

    handlerRegionManagementCancel(){
        this.setState({
            regionManagementVisible:false
        });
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
RegionManagementForm = createForm()(RegionManagementForm);

class DidDeleteMonitoringTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            didDeleteMonitoringVisible:false,
            features:[],
            featureId: ''
        }
    }

    render(){
        let {lang} = this.props;
        let {features} = this.state;
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name'
        },{
            title:lang.description,
            dataIndex:'description'
        },{
            title:lang.deleteTime,
            dataIndex:'deletedAt'
        }];
        let dataSource = this.handleFormatFeatures(features);

        return(
            <Row>
                <Button onClick={this.handlerDidDeleteMonitoringClick.bind(this)}>{lang.didDeleteMonitoring}</Button>
                <Modal title={lang.didDeleteMonitoring} visible={this.state.didDeleteMonitoringVisible}
                       footer={[]} onCancel={this.handlerDidDeleteMonitoringCancel.bind(this)}>
                    <Row>
                        <Button type="primary" onClick={this.handleRecoverFeatures.bind(this)}>{lang.recovery}</Button>
                    </Row>
                    <Row style={{marginTop:'1em'}}>
                        <Table onRowClick={this.handleSelectedFeature.bind(this)} dataSource={dataSource} columns={columns} size='middle' pagination={false} bordered/>
                    </Row>
                </Modal>
            </Row>
        )
    }

    handleRecoverFeatures(){
        let {lang} = this.props;
        let {featureId} = this.state;
        console.log(featureId);
        if(featureId){
            recoverFeature(featureId).then(({response,body}) => {
                message.success(lang.recoverSuccessfully);
                this.setState({
                    featureId: ''
                });
            }).then(() => {
                this.handlerDidDeleteMonitoringClick();
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handleSelectedFeature(data,index){
        this.setState({
            featureId: data.key
        });
    }

    handleFormatFeatures(features){
        let dataSource = [];
        if(features){
            features.forEach(feature => {
                let dimensions = feature.dimensions;
                dimensions.forEach(dimension => {
                    let obj ={};
                    let delDate = dimension.deletedAt;
                    if(delDate){
                        let date = delDate.split('T');
                        let time = date[1].split('.');
                        delDate = date[0] + ' ' + time[0];
                    }
                    obj.name = feature.name;
                    if(dimension.name){
                        obj.name = feature.name + '[' + dimension.name + ']';
                    }
                    obj.key = dimension.id;
                    obj.description = dimension.description;
                    obj.deletedAt = delDate;
                    dataSource.push(obj);
                });
            });
        }
        return dataSource;
    }

    handlerDidDeleteMonitoringClick(){
        let {partId} = this.props;
        if(partId){
            listDeletedFeatures(partId).then(({response,body}) => {
                this.setState({
                    features:body.features,
                    didDeleteMonitoringVisible:true
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }

    handlerDidDeleteMonitoringCancel(){
        this.setState({
            didDeleteMonitoringVisible:false
        });
    }
}

class LeadMonitoringMessageTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            leadMonitoringMessageVisible:false
        }
    }

    render(){
        let {lang} = this.props;
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'monitoringName'
        },{
            title:'UT',
            dataIndex:'UT'
        },{
            title:'LT',
            dataIndex:'LT'
        },{
            title:'US',
            dataIndex:'US'
        },{
            title:'LS',
            dataIndex:'LS'
        },{
            title:'UR',
            dataIndex:'UR'
        },{
            title:'LR',
            dataIndex:'LR'
        },{
            title:lang.cpUpperLimit,
            dataIndex:'cpUpperLimit'
        },{
            title:lang.cpLowerLimit,
            dataIndex:'cpLowerLimit'
        },{
            title:lang.cpkUpperLimit,
            dataIndex:'cpkUpperLimit'
        },{
            title:lang.cpkLowerLimit,
            dataIndex:'cpkLowerLimit'
        },{
            title:lang.sixUpperLimit,
            dataIndex:'sixUpperLimit'
        },{
            title:lang.sixLowerLimit,
            dataIndex:'sixLowerLimit'
        },{
            title:lang.monitoringLevel,
            dataIndex:'monitoringLevel'
        },{
            title:lang.monitoringDescription,
            dataIndex:'monitoringDescription'
        }];
        let dataSource = [{
            key:'1',
            monitoringName:'wrr',
            UT:'ddg',
            LT:'wew',
            US:'kl44',
            LS:'2775',
            UR:'2.55',
            LR:'2.17',
            cpUpperLimit:'7878',
            cpLowerLimit:'554',
            cpkUpperLimit:'3654',
            cpkLowerLimit:'5898',
            sixUpperLimit:'3465',
            sixLowerLimit:'5687',
            monitoringLevel:'wewe',
            monitoringDescription:'6589'
        }];
        return(
            <Row>
                <Button onClick={this.handlerLeadMonitoringMessageClick.bind(this)}>{lang.leadMonitoringMessage}</Button>
                <Modal title={lang.leadMonitoringMessage} visible={this.state.leadMonitoringMessageVisible} width='100em' okText={lang.lead}
                       cancel={lang.cancel} onOk={this.handlerLeadMonitoringMessageOk.bind(this)} onCancel={this.handlerLeadMonitoringMessageCancel.bind(this)}>
                    <Row>
                        <Col span='2'>1.{lang.chooseLeadFile}</Col>
                        <Col span='16'>
                            <Input type='file'/>
                        </Col>
                    </Row>
                    <Row style={{marginTop:'1em'}}>
                        <Row>2.{lang.leadMessagePreview}</Row>
                        <Table dataSource={dataSource} columns={columns} size='middle' pagination={false} bordered/>
                    </Row>
                </Modal>
            </Row>
        )
    }

    handlerLeadMonitoringMessageClick(){
        this.setState({
            leadMonitoringMessageVisible:true
        });
    }

    handlerLeadMonitoringMessageOk(){
        this.setState({
            leadMonitoringMessageVisible:false
        });
    }

    handlerLeadMonitoringMessageCancel(){
        this.setState({
            leadMonitoringMessageVisible:false
        });
    }
}

class ButtonNav extends Component {

    constructor(props){
        super(props);
        this.state = {

        }
    }

    render(){
        let {lang,partId,setError,feature,features,regions} = this.props;
        return (
            <Row type='flex' className="v-toolbar">
                <Col>
                    <NewFunctionSizeForm lang={lang} partId={partId} setError={setError}/>
                </Col>
                <Col offset='1'>
                    <EditFunctionSizeForm lang={lang} partId={partId} setError={setError} feature={feature}/>
                </Col>
                <Col offset='1'>
                    <Button onClick={this.handlerDeleteFeature.bind(this)}>{lang.delete}</Button>
                </Col>
                <Col offset='1'>
                    <RegionManagementForm lang={lang} partId={partId} features={features} regions={regions} getModelDetailRequest={this.props.getModelDetailRequest} setError={setError}/>
                </Col>
                <Col offset='1'>
                    <DidDeleteMonitoringTable lang={lang} partId={partId} setError={setError}/>
                </Col>
                <Col offset='1'>
                    <LeadMonitoringMessageTable lang={lang}/>
                </Col>
                <Col offset='1'>
                    <Button onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                </Col>
                <Col offset='1'>
                    <Button onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                </Col>
            </Row>
        )
    }

    handlerDeleteFeature(){
        let {lang,setError,feature} = this.props;
        if(feature.key){
            confirm({
                title: lang.sureDeletePoint + '\"'+ feature.name +'\"？',
                onOk() {
                    deleteMonitoring(feature.key).then(({response, body}) => {
                        let successMessage = lang.deletedSuccessfully;
                        message.success(successMessage);
                    }).catch(err => {
                        setError(err);
                    });
                },
                onCancel() {}
            });
        }
    }

    handlerExportMonitoringMessageClick(){

    }

    handlerRelevantDeviceClick(){

    }
}

class MonitoringManagementPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            partId:'',
            regionId:''
        }
    }
    render(){
        let {lang,setError} = this.props;
        let model = this.getModel(this.props);
        let features = [];
        let regions = [];
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.monitoringManagement}</div>
                <MonitoringManagementList lang={lang} getModelDetailRequest={this.props.getModelDetailRequest} regionId={this.state.regionId}  partId={this.state.partId} setError={setError} features={features} regions={regions}/>
            </div>
        )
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

    componentWillReceiveProps(nextProps){
        const {partCatalogCurrentNode} = nextProps.appState;
        if (!partCatalogCurrentNode || partCatalogCurrentNode.type !== 'part' && partCatalogCurrentNode.type != 'region') {
            return;
        }
        const {models, regions} = nextProps;
        let modelId,regionId = null;
        if (partCatalogCurrentNode.type === 'part') {
            modelId = partCatalogCurrentNode.id;
        } else if (partCatalogCurrentNode.type == 'region') {
            regionId = partCatalogCurrentNode.id;
            const region = regions.getById(regionId);
            modelId = region.get('modelId');
        }
        this.setState({
            partId:modelId,
            regionId:regionId
        });
        const model = models.getById(modelId);
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId});
        }
    }
}

MonitoringManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: MonitoringManagementPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'features',
        'models',
        'devicesList',
        'regionsList'
    ],
    actionProps: [
        'setError',
        'devicesListRequest',
        'getModelDetailRequest'
    ]
});