/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal} from 'antd';
import {addDepartmentFormSubmit,editDepartmentFormSubmit,delDepartment} from '../apis/departmentsApi';
const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;


class DepartmentManagementForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            departmentCode:'',
            departmentName:'',
            departmentId:'',
            current:'',
            delVisible:false
        }
    }

    render(){
        let {lang,departmentsList} = this.props;

        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        const marginTop = {
            marginTop:'1em'
        };
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.code} id={item.id}>{item.name}</MenuItem>;
        });

        return(
            <div style={marginTop}>
                <Row type="flex" justify="start">
                    <Col span='2'>
                        <Button type="primary" onClick={this.addDepartment.bind(this)}>{lang.add}</Button>
                    </Col>
                    <Col span='2'>
                        <Button type="primary" onClick={this.deleteDepartment.bind(this)}>{lang.delete}</Button>
                        <Modal title={lang.confirm} visible={this.state.delVisible}
                               onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handlerDelCancel.bind(this)}>
                            <p>{lang.confirmDelUser}</p>
                        </Modal>
                    </Col>
                </Row>
                <Row type="flex" justify="start" style={marginTop}>
                    <Col span='3'>
                        <Collapse defaultActiveKey={['1']}  >
                            <Panel header={lang.departmentsList} key="1">
                                <Menu selectedKeys={[this.state.current]} style={{width:300}} onClick={this.handlerSelect.bind(this)}>
                                    {loopMenu(departmentsList)}
                                </Menu>
                            </Panel>
                        </Collapse>
                    </Col>
                    <Col span='6'>
                        <Form form={this.props.form} horizontal>
                            <FormItem {...formItemLayout} label={lang.departmentCode}>
                                <Input type="text" value={this.state.departmentCode} onChange={this.handleDeptnoChange.bind(this)}/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.departmentName}>
                                <Input type="text" value={this.state.departmentName} onChange={this.handleNameChange.bind(this)}/>
                            </FormItem>
                            <Row style={marginTop} type="flex" justify="center">
                                <Button type="primary" onClick={this.handlerSaveDepartmentForm.bind(this)}>{lang.save}</Button>
                            </Row>
                        </Form>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount(){
        let {departmentsList} = this.props;
        this.setState({
            departmentCode:departmentsList[0].code,
            departmentName:departmentsList[0].name,
            departmentId:departmentsList[0].id,
            current:departmentsList[0].code
        });
    }
    addDepartment(){
        this.setState({
            departmentCode:'',
            departmentName:'',
            departmentId:''
        });
    }

    handlerSelect(e){
        let {departmentsList} = this.props;
        departmentsList.forEach((item) => {
            if(e.key === item.code){
                this.setState({
                    departmentCode:item.code,
                    departmentName:item.name,
                    departmentId:item.id,
                    current:e.key
                });
            }
        });
    }
    handleDeptnoChange(e){
        this.setState({
            departmentCode: e.target.value
        });
    }
    handleNameChange(e){
        this.setState({
            departmentName: e.target.value
        });
    }
    deleteDepartment(){
        this.setState({
            delVisible:true
        });
    }
    handlerDelSureClick(){
        let departmentId = this.state.departmentId;
        if(departmentId){
            delDepartment(departmentId).then(({response, body}) => {
                message.success('删除成功');
                this.setState({
                    delVisible:false
                });
            }).then(() => {
                this.props.departmentsListRequest();
            }).then(() => {
                let {departmentsList} = this.props;
                this.setState({
                    departmentCode:departmentsList[0].code,
                    departmentName:departmentsList[0].name,
                    current:departmentsList[0].code,
                    departmentId:departmentsList[0].id
                });
            }).catch(err => {
                message.error('删除失败');
                this.setState({
                    delVisible:false
                });
                this.props.setError(err);
            });
        }else{
            message.error('请选取删除的部门');
        }
    }
    handlerDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerSaveDepartmentForm(){
        let departmentId = this.state.departmentId;
        let departmentCode = this.state.departmentCode;
        let departmentName = this.state.departmentName;
        let parentId = 0;
        let children = [];
        let department = {
            id:departmentId,
            code:departmentCode,
            name:departmentName,
            parentId:parentId,
            children:children
        };
        if(departmentId){
            editDepartmentFormSubmit(department).then(({response, body}) => {
                message.success('修改成功');
            }).then(() => {
                this.props.departmentsListRequest();
            }).then(() => {
                this.setState({
                    current:departmentCode,
                    departmentId:departmentId
                });
            }).catch(err => {
                message.error('修改失败');
                this.props.setError(err);
            });
        }else{
            department = {
                code:departmentCode,
                name:departmentName,
                parentId:parentId,
                children:children
            };
            addDepartmentFormSubmit(department).then(({response, body}) => {
                message.success('添加成功');
            }).then(() => {
                this.props.departmentsListRequest();
            }).then(() => {
                this.setState({
                    current:departmentCode
                });
            }).catch(err => {
                message.error('添加失败');
                this.props.setError(err);
            });
        }
    }
}

DepartmentManagementForm = createForm()(DepartmentManagementForm);

class DepartmentManagementPage extends Component{
    render(){
        let {lang,departmentsList,setError} = this.props;
        if(departmentsList.length==0){
            return null;
        }
        return (
            <div className="">
                <h2>{lang.departmentManagement}</h2>
                <DepartmentManagementForm lang={lang} setError={setError} departmentsListRequest={this.props.departmentsListRequest}  departmentsList={departmentsList}/>
            </div>
        )
    }

    componentWillMount(){
        this.props.departmentsListRequest();
    }
}

export default reduxUtility.connectComponent({
    component: DepartmentManagementPage,
    stateProps: [
        'lang',
        'departmentsList'
    ],
    actionProps: [
        'setError',
        'departmentsListRequest'
    ]
});