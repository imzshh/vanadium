/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal,Switch} from 'antd';
import {addImportFeeds,editImportFeeds,deleteImportFeeds} from '../apis/importingFeedsApi';

const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;


class ImportingFeedsForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            current:'',
            isAdd:false,
            importingId:null,
            delVisible:false
        }
    }

    render(){
        let {lang,importFeedList,setError} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        const marginTop = {
            marginTop:'1em'
        };
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id}>{item.directory}</MenuItem>;
        });

        let directoryPath='',recursiveDisabled=false,modelCode='',companyCode='',
            plantCode='',shopCode='',stationCode='',dataTypeCode='',partCode='',isOrdisabled=false,isAdd=this.state.isAdd;
        if(importFeedList&&!isAdd){
            let importingId = this.state.importingId;
            importFeedList.forEach((item) => {
                if(item.id == importingId){
                    directoryPath = item.directory;
                    recursiveDisabled = item.recursive;
                    modelCode = item.defaultModelCode;
                    companyCode = item.defaultCompanyCode;
                    plantCode = item.defaultPlantCode;
                    shopCode = item.defaultShopCode;
                    stationCode = item.defaultStationCode;
                    dataTypeCode = item.dataType;
                    partCode = item.defaultPartCode;
                    isOrdisabled = item.disabled;
                }
            });
        }
        let directory = getFieldProps('directory',{
            initialValue:directoryPath
        });
        let recursive = getFieldProps('recursive',{
            valuePropName:'checked',
            initialValue:recursiveDisabled
        });
        let dataType = getFieldProps('dataType',{
            initialValue:dataTypeCode
        });
        let defaultCompanyCode = getFieldProps('defaultCompanyCode',{
            initialValue:companyCode
        });
        let defaultPlantCode = getFieldProps('defaultPlantCode',{
            initialValue:plantCode
        });
        let defaultShopCode = getFieldProps('defaultShopCode',{
            initialValue:shopCode
        });
        let defaultStationCode = getFieldProps('defaultStationCode',{
            initialValue:stationCode
        });
        let defaultModelCode = getFieldProps('defaultModelCode',{
            initialValue:modelCode
        });
        let defaultPartCode = getFieldProps('defaultPartCode',{
            initialValue:partCode
        });
        let disabled = getFieldProps('disabled',{
            valuePropName:'checked',
            initialValue:isOrdisabled
        });
        return(
            <div style={marginTop}>
                <Row type="flex" justify="start">
                    <Col span='2'>
                        <Button type="primary" onClick={this.handlerAdd.bind(this)}>{lang.add}</Button>
                    </Col>
                    <Col span='2'>
                        <Button type="primary" onClick={this.handlerDelete.bind(this)}>{lang.delete}</Button>
                        <Modal title={lang.confirm} visible={this.state.delVisible}
                               onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handlerDelCancel.bind(this)}>
                            <p>{lang.confirmDelUser}</p>
                        </Modal>
                    </Col>
                </Row>
                <Row type="flex" justify="start" style={marginTop}>
                    <Col span='3'>
                        <Collapse defaultActiveKey={['1']}  >
                            <Panel header={lang.monitoringPath} key="1">
                                <Menu selectedKeys={[this.state.current]} style={{width:300}} onClick={this.handlerSelect.bind(this)}>
                                    {loopMenu(importFeedList)}
                                </Menu>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span='6'>
                        <Form form={this.props.form} horizontal onSubmit={this.handlerSaveForm.bind(this)}>
                            <FormItem {...formItemLayout} label={lang.monitoringPath}>
                                <Input type="text" {...directory}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.monitoringSubfolder}>
                                <Switch {...recursive} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.dataFormat}>
                                <Input type="text" {...dataType} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.company}>
                                <Input type="text" {...defaultCompanyCode}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.plant}>
                                <Input type="text" {...defaultPlantCode} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.shop}>
                                <Input type="text" {...defaultShopCode} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.station}>
                                <Input type="text" {...defaultStationCode} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.carType}>
                                <Input type="text" {...defaultModelCode} />
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.part}>
                                <Input type="text" {...defaultPartCode}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.enOrdisabled}>
                                <Switch {...disabled}/>
                            </FormItem>
                            <Row style={marginTop} type="flex" justify="center">
                                <Button type="primary" htmlType="submit">{lang.save}</Button>
                            </Row>
                        </Form>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount(){
        let {importFeedList} = this.props;
        this.setState({
            importingId:importFeedList[0].id,
            current:''+importFeedList[0].id
        });
    }

    handlerAdd(){
        this.setState({
            isAdd:true,
            current:''
        });
    }

    handlerSelect(e){
        this.setState({
            current:''+e.key,
            importingId:e.key,
            isAdd:false
        });

    }

    handlerDelete(){
        this.setState({
            delVisible:true
        });
    }

    handlerDelSureClick(){
        let id = this.state.importingId;
        deleteImportFeeds(id).then(({response, body}) => {
            message.success('删除成功');
        }).then(() => {
            this.props.listImportFeedsRequest();
        }).then(() => {
            let {importFeedList} = this.props;
            let current = '' + importFeedList[0].id;
            let importingId = importFeedList[0].id;
            if(importFeedList.length==0){
                current = '';
                importingId = '';
            }
            this.setState({
                current:current,
                importingId:importingId,
                delVisible:false
            });
        }).catch(err => {
            this.setState({
                delVisible:false
            });
            this.props.setError(err);
        });
    }

    handlerDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerSaveForm(event){
        event.preventDefault();
        this.props.form.validateFields((errors, values) => {
            let options = {
                importFeed:values
            };
            let isAdd = this.state.isAdd;
            if(isAdd){
                let obj;
                addImportFeeds(options).then(({response, body}) => {
                    obj = body.importFeed;
                    message.success('添加成功');
                }).then(() => {
                    this.props.listImportFeedsRequest();
                }).then(() => {
                    if(obj.id){
                        this.setState({
                            current:'' + obj.id,
                            importingId:obj.id
                        });
                    }
                }).catch(err => {
                    this.props.setError(err);
                });
            }else{
                let id = parseInt(this.state.importingId);
                options = {
                    importFeedId:id,
                    importFeed:values
                };
                console.log(options);
                editImportFeeds(id,{importFeed:values}).then(({response, body}) => {
                    message.success('修改成功');
                }).then(() => {
                    this.props.listImportFeedsRequest();
                }).catch(err => {
                    this.props.setError(err);
                });
            }
        });
    }
}

ImportingFeedsForm = createForm()(ImportingFeedsForm);

class ImportingFeedsPage extends Component{
    render(){
        let {lang,importFeedList,setError} = this.props;
        if(!importFeedList||importFeedList.length==0){
            return null;
        }

        return (
            <div className="">
                <h2>{lang.menuItemImportingFeeds}</h2>
                <ImportingFeedsForm lang={lang} listImportFeedsRequest={this.props.listImportFeedsRequest}  importFeedList={importFeedList} setError={setError}/>
            </div>
        )
    }

    componentWillMount(){
        this.props.listImportFeedsRequest();
    }
}

export default reduxUtility.connectComponent({
    component: ImportingFeedsPage,
    stateProps: [
        'lang',
        'importFeedList'
    ],
    actionProps: [
        'setError',
        'listImportFeedsRequest'
    ]
});