/**
 * Created by benyue.liu on 2016/5/4.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Select,Menu,Collapse,message,Modal,Switch} from 'antd';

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

        const loopMenu = data => data.map((item) => {
            return <Row type='flex' key={item} justify='center'>
                <Col span='2'>121</Col>
                <Col span='2'>31</Col>
                <Col span='1'>3123</Col>
                <Col span='1'>21</Col>
                <Col span='1'>313</Col>
                <Col span='1'>ds</Col>
                <Col span='1'>bfd</Col>
                <Col span='1'>sds</Col>
                <Col span='1'>we</Col>
                <Col span='1'>wewe</Col>
                <Col span='1'>dvv</Col>
                <Col span='1'>dsv</Col>
                <Col span='1'>ewe</Col>
                <Col span='1'>tgt</Col>
                <Col span='1'>lkj</Col>
                <Col span='1'>tyt</Col>
            </Row>
        });
        return(
            <Row>
                <Row type='flex' justify='center'>
                    <Col span='2'>{lang.monitoringName}</Col>
                    <Col span='2'>{lang.description}</Col>
                    <Col span='1'>{lang.theoreticalValue}</Col>
                    <Col span='1'>{lang.trendUpperLimit}</Col>
                    <Col span='1'>{lang.trendLowerLimit}</Col>
                    <Col span='1'>{lang.specUpperLimit}</Col>
                    <Col span='1'>{lang.specLowerLimit}</Col>
                    <Col span='1'>{lang.rejectUpperLimit}</Col>
                    <Col span='1'>{lang.rejectLowerLimit}</Col>
                    <Col span='1'>{lang.cpUpperLimit}</Col>
                    <Col span='1'>{lang.cpLowerLimit}</Col>
                    <Col span='1'>{lang.cpkUpperLimit}</Col>
                    <Col span='1'>{lang.cpkLowerLimit}</Col>
                    <Col span='1'>{lang.sixUpperLimit}</Col>
                    <Col span='1'>{lang.sixLowerLimit}</Col>
                    <Col span='1'>{lang.monitoringLevel}</Col>
                </Row>
                {loopMenu([1])}
            </Row>
        )
    }
}

class MonitoringManagementPage extends Component {
    render(){
        let {lang} = this.props;

        return (
            <div className="">
                <h2>{lang.monitoringManagement}</h2>
                <Row>
                    <Button type="primary" onClick={this.handlerNewFunctionSizeClick.bind(this)}>{lang.delete}</Button>
                    <Modal title={lang.newFunctionSize} visible={this.state.newFunctionSizeVisible}
                           onOk={this.handlerNewFunctionSizeOk.bind(this)} onCancel={this.handlerNewFunctionSizCancel.bind(this)}>
                        <NewFunctionSizeForm lang={lang}/>
                    </Modal>
                </Row>
                <MonitoringManagementList lang={lang}/>
            </div>
        )
    }

    constructor(props){
        super(props);
        this.state = {
            newFunctionSizeVisible:false
        }
    }

    handlerNewFunctionSizeClick(){
        this.setState({
            newFunctionSizeVisible:true
        })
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
        'clearError'
    ]
});