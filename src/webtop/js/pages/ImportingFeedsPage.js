/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal,Switch} from 'antd';
//import {addDepartmentFormSubmit,editDepartmentFormSubmit,delDepartment} from '../apis/departmentsApi';
const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;


class ImportingFeedsForm extends Component {
    render(){
        let {lang} = this.props;

        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        const marginTop = {
            marginTop:'1em'
        };
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id}>{item.name}</MenuItem>;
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
                                <Menu defaultSelectedKeys={[this.state.current]} style={{width:300}} onClick={this.handlerSelect.bind(this)}>

                                </Menu>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span='6'>
                        <Form form={this.props.form} horizontal>
                            <FormItem {...formItemLayout} label={lang.monitoringPath}>
                                <Input type="text" value={this.state.monitoringPath} onChange={this.handlerPathChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.monitoringSubfolder}>
                                <Switch checked={this.state.monitoringSubfolder} onChange={this.handlerSubfolderChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.dataFormat}>
                                <Input type="text" value={this.state.dataFormat} onChange={this.handlerDataFormatChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.company}>
                                <Input type="text" value={this.state.company} onChange={this.handlerCompanyChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.factory}>
                                <Input type="text" value={this.state.factory} onChange={this.handlerFactoryChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.workshop}>
                                <Input type="text" value={this.state.workshop} onChange={this.handlerWorkshopChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.station}>
                                <Input type="text" value={this.state.station} onChange={this.handlerStationChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.carType}>
                                <Input type="text" value={this.state.carType} onChange={this.handlerCarTypeChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.component}>
                                <Input type="text" value={this.state.component} onChange={this.handlerComponentChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.enOrdisabled}>
                                <Switch checked={this.state.enOrdisabled} onChange={this.handlerEnOrdisabledChange.bind(this)}/>
                            </FormItem>
                            <Row style={marginTop} type="flex" justify="center">
                                <Button type="primary" onClick={this.handlerSaveForm.bind(this)}>{lang.save}</Button>
                            </Row>
                        </Form>
                    </Col>
                </Row>
            </div>
        )
    }
    constructor(props){
        super(props);
        this.state = {
            current:'',
            monitoringPath:'',
            monitoringSubfolder:true,
            dataFormat:'',
            company:'',
            factory:'',
            workshop:'',
            station:'',
            carType:'',
            component:'',
            enOrdisabled:false,
            delVisible:false
        }
    }
    componentWillMount(){
        let {} = this.props;
        this.setState({

        });
    }
    handlerAdd(){
        this.setState({

        });
    }

    handlerSelect(e){
        let {} = this.props;

    }
    handlerPathChange(e){
        this.setState({

        });
    }
    handlerSubfolderChange(e){
        this.setState({

        });
    }
    handlerDataFormatChange(e){
        this.setState({

        });
    }
    handlerCompanyChange(e){
        this.setState({

        });
    }
    handlerFactoryChange(e){
        this.setState({

        });
    }
    handlerWorkshopChange(e){
        this.setState({

        });
    }
    handlerStationChange(e){
        this.setState({

        });
    }
    handlerCarTypeChange(e){
        this.setState({

        });
    }
    handlerComponentChange(e){
        this.setState({

        });
    }
    handlerEnOrdisabledChange(e){
        this.setState({

        });
    }
    handlerDelete(){
        this.setState({
            delVisible:true
        });
    }
    handlerDelSureClick(){

    }
    handlerDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerSaveForm(){


    }
}

ImportingFeedsForm = createForm()(ImportingFeedsForm);

class ImportingFeedsPage extends Component{
    render(){
        let {lang} = this.props;

        return (
            <div className="">
                <h2>{lang.departmentManagement}</h2>
                <ImportingFeedsForm lang={lang}/>
            </div>
        )
    }

    componentWillMount(){

    }
}

ImportingFeedsPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: ImportingFeedsPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'clearError'
    ]
});