/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Select,Menu,Collapse,message,Modal,Switch,Table} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Option = Select.Option;
const Panel = Collapse.Panel;

class NewFunctionSizeForm extends Component {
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
        let monitoringName = getFieldProps('monitoringName',{
            initialValue:''
        });
        let formula = getFieldProps('formula',{
            initialValue:''
        });
        return(
            <Form form={this.props.form} horizontal>
                <Collapse defaultActiveKey={['1','2','3']}  >
                    <Panel header={lang.basicInfo} key="1">
                        <FormItem {...formItemLayout} label={lang.monitoringName}>
                            <Input type="text" {...monitoringName}/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.formula}>
                            <Input type="textarea" {...formula} disabled={true}/>
                        </FormItem>
                    </Panel>
                    <Panel header={lang.productionTrendSet} key="2">
                        <Row>
                            <Col span='12'>
                                <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                            </Col>
                            <Col span='12'>
                                <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                                    <Input type="number" />
                                </FormItem>
                            </Col>
                        </Row>
                    </Panel>
                    <Panel header={lang.technologyTrendSet} key="3">
                        <Row>
                            <Col span='12'>
                                <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                                    <Input type="number" />
                                </FormItem>
                            </Col>
                            <Col span='12'>
                                <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                                    <Input type="number" />
                                </FormItem>
                                <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                                    <Input type="number" />
                                </FormItem>
                            </Col>
                        </Row>
                    </Panel>
                </Collapse>
                <FormItem {...formItemLayout} label={lang.monitoringLevel} style={{marginTop:'1em'}}>
                    <Select {...monitoringName} />
                </FormItem>
                <FormItem {...formItemLayout} label={lang.description}>
                    <Input type="text" {...monitoringName}/>
                </FormItem>
            </Form>
        )
    }
}

NewFunctionSizeForm = createForm()(NewFunctionSizeForm);

class MonitoringManagementList extends Component {
    render(){
        let {lang} = this.props;
        let tableHeadData = [{
            title:lang.monitoringName,
            dataIndex:'monitoringName'
        },{
            title:lang.description,
            dataIndex:'description'
        },{
            title:lang.theoreticalValue,
            dataIndex:'theoreticalValue'
        },{
            title:lang.trendUpperLimit,
            dataIndex:'trendUpperLimit'
        },{
            title:lang.trendLowerLimit,
            dataIndex:'trendLowerLimit'
        },{
            title:lang.specUpperLimit,
            dataIndex:'specUpperLimit'
        },{
            title:lang.specLowerLimit,
            dataIndex:'specLowerLimit'
        },{
            title:lang.rejectUpperLimit,
            dataIndex:'rejectUpperLimit'
        },{
            title:lang.rejectLowerLimit,
            dataIndex:'rejectLowerLimit'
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
        }];
        const dataSource = [{
            monitoringLevel:565756666,
            sixLowerLimit:232,
            sixUpperLimit:3423,
            cpkLowerLimit:476888,
            cpkUpperLimit:786766,
            cpLowerLimit:55565,
            cpUpperLimit:454546,
            rejectLowerLimit:4544338,
            rejectUpperLimit:95655,
            specLowerLimit:765454,
            specUpperLimit:5945458,
            trendLowerLimit:995495,
            trendUpperLimit:845747,
            theoreticalValue:933432,
            description:73843,
            monitoringName:56623,
            key:'1'
        }];
        return(
            <Row style={{marginTop:'1em',marginRight:'1em'}}>
                <Table key dataSource={dataSource} columns={tableHeadData} size='middle' pagination={false} bordered />
            </Row>
        )
    }
}

class RegionManagementForm extends Component {
    render(){
        let {lang} = this.props;
        return(
            <Form form={this.props.form} horizontal>
                <Row type='flex' justify='start'>
                    <Col span='3'>
                        <Button type="primary" >{lang.add}</Button>
                    </Col>
                    <Col span='3'>
                        <Button type="primary" >{lang.delete}</Button>
                    </Col>
                </Row>
                <Row type='flex' justify='start' style={{marginTop:'1em'}}>
                    <Col span='8'>
                        <Collapse defaultActiveKey={['1']}  >
                            <Panel header={lang.region} key="1">

                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span='16' >
                        <Row type='flex' justify='start'>
                            <Col span='2' offset='1'>
                                {lang.regionName}
                            </Col>
                            <Col span='21'>
                                <Input type='text' />
                            </Col>
                        </Row>
                        <Row type='flex' justify='start' style={{marginTop:'1em'}}>
                            <Col span='2' offset='1'>
                                {lang.monitoring}
                            </Col>
                            <Col span='17'>
                                <Collapse defaultActiveKey={['1']}>
                                    <Panel header={lang.monitoringName} key="1">

                                    </Panel>
                                </Collapse>
                                <Button type="primary" style={{marginTop:'1em'}}>{lang.save}</Button>
                            </Col>
                            <Col span='4'>
                                <Row>
                                    <Button type="primary" style={{width:'7.5em',marginLeft:'1em'}}>{lang.addMonitoring}</Button>
                                </Row>
                                <Row style={{marginTop:'1em'}}>
                                    <Button type="primary" style={{width:'7.5em',marginLeft:'1em'}}>{lang.remove}</Button>
                                </Row>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Form>
        )
    }
}
RegionManagementForm = createForm()(RegionManagementForm);

class DidDeleteMonitoringTable extends Component {
    render(){
        let {lang} = this.props;
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'monitoringName'
        },{
            title:lang.description,
            dataIndex:'description'
        },{
            title:lang.deleteTime,
            dataIndex:'deleteTime'
        }];
        let dataSource = [{
            key:'1',
            monitoringName:'qwq',
            description:'1212121',
            deleteTime:'12:45:22'
        }];
        return(
            <Row>
                <Row>
                    <Button type="primary" >{lang.recovery}</Button>
                </Row>
                <Row style={{marginTop:'1em'}}>
                    <Table dataSource={dataSource} columns={columns} size='middle' pagination={false} bordered/>
                </Row>
            </Row>
        )
    }
}

class LeadMonitoringMessageTable extends Component {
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
            </Row>
        )
    }
}

class ButtonNav extends Component {

    constructor(props){
        super(props);
        this.state = {
            newFunctionSizeVisible:false,
            regionManagementVisible:false,
            didDeleteMonitoringVisible:false,
            leadMonitoringMessageVisible:false
        }
    }

    render(){
        let {lang} = this.props;

        return (
            <Row type='flex' justify='start' style={{marginTop:'1em'}}>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.newFunctionSize}</Button>
                    <Modal title={lang.newFunctionSize} visible={this.state.newFunctionSizeVisible}
                           onOk={this.handlerNewFunctionSizeOk.bind(this)} onCancel={this.handlerNewFunctionSizCancel.bind(this)}>
                        <NewFunctionSizeForm lang={lang}/>
                    </Modal>
                </Col>
                <Col span='1'>
                    <Button type="primary" >{lang.edit}</Button>
                </Col>
                <Col span='1'>
                    <Button type="primary" >{lang.delete}</Button>
                </Col>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerRegionManagementClick.bind(this)}>{lang.regionManagement}</Button>
                    <Modal title={lang.regionManagement} visible={this.state.regionManagementVisible} width='80em'
                           footer={[]} onCancel={this.handlerRegionManagementCancel.bind(this)}>
                        <RegionManagementForm lang={lang}/>
                    </Modal>
                </Col>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerDidDeleteMonitoringClick.bind(this)}>{lang.didDeleteMonitoring}</Button>
                    <Modal title={lang.didDeleteMonitoring} visible={this.state.didDeleteMonitoringVisible}
                          footer={[]} onCancel={this.handlerDidDeleteMonitoringCancel.bind(this)}>
                        <DidDeleteMonitoringTable lang={lang}/>
                    </Modal>
                </Col>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerLeadMonitoringMessageClick.bind(this)}>{lang.leadMonitoringMessage}</Button>
                    <Modal title={lang.leadMonitoringMessage} visible={this.state.leadMonitoringMessageVisible} width='100em' okText={lang.lead}
                           cancel={lang.cancel} onOk={this.handlerLeadMonitoringMessageOk.bind(this)} onCancel={this.handlerLeadMonitoringMessageCancel.bind(this)}>
                        <LeadMonitoringMessageTable lang={lang}/>
                    </Modal>
                </Col>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerExportMonitoringMessageClick.bind(this)}>{lang.exportMonitoringMessage}</Button>
                </Col>
                <Col span='2'>
                    <Button type="primary" onClick={this.handlerRelevantDeviceClick.bind(this)}>{lang.relevantDevice}</Button>
                </Col>
            </Row>
        )
    }

    handlerNewFunctionSizeClick(){
        this.setState({
            newFunctionSizeVisible:true
        });
    }

    handlerNewFunctionSizeOk(){
        this.setState({
            newFunctionSizeVisible:false
        });
    }

    handlerNewFunctionSizCancel(){
        this.setState({
            newFunctionSizeVisible:false
        });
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

    handlerDidDeleteMonitoringClick(){
        this.setState({
            didDeleteMonitoringVisible:true
        });
    }

    handlerDidDeleteMonitoringCancel(){
        this.setState({
            didDeleteMonitoringVisible:false
        });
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

    handlerExportMonitoringMessageClick(){

    }

    handlerRelevantDeviceClick(){

    }
}

class MonitoringManagementPage extends Component {
    render(){
        let {lang} = this.props;

        return (
            <div className="">
                <h2>{lang.monitoringManagement}</h2>
                <ButtonNav lang={lang}/>
                <MonitoringManagementList lang={lang}/>
            </div>
        )
    }
}

MonitoringManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: MonitoringManagementPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});