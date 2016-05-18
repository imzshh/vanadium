/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Collapse,message,Modal} from 'antd';
import {listDepartments,addDepartment,editDepartment,delDepartment} from '../apis/departmentsApi';
import VForm from '../components/VForm';

const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const Panel = Collapse.Panel;


class DepartmentForm extends Component {

    render(){
        let {lang,department} = this.props;
        let items = [
            {
                id: 'code',
                label: lang.departmentCode
            },
            {
                id: 'name',
                label: lang.departmentName
            }
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return(
            <VForm items={items} actions={actions} data={department} onSubmitData={this.props.onSubmitForm}></VForm>
        )
    }
}

class DepartmentManagementPage extends Component{

    constructor(props){
        super(props);
        this.state = {
            department:{},
            current:'',
            delVisible:false
        }
    }

    render(){
        let {lang,departments} = this.props;
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.code} id={item.id}>{item.name}</MenuItem>;
        });

        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.departmentManagement}</div>
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.addDepartment.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.deleteDepartment.bind(this)}>{lang.delete}</Button>
                    <Modal title={lang.confirm} visible={this.state.delVisible}
                           onOk={this.handlerDelSureClick.bind(this)} onCancel={this.handlerDelCancel.bind(this)}>
                        <p>{lang.confirmDelUser}</p>
                    </Modal>
                </div>
                <Row type="flex" justify="start">
                    <Col span='8'>
                        <Menu selectedKeys={[this.state.current]} onClick={this.handlerSelect.bind(this)}>
                            {loopMenu(departments)}
                        </Menu>
                    </Col>
                    <Col span='8'>
                        <div className="v-form-container-sm">
                            <DepartmentForm lang={lang} department={this.state.department} onSubmitForm={this.handlerSaveDepartmentForm.bind(this)}/>
                        </div>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount(){
        let {departments} = this.props;
        if (!departments || !departments.length) {
            this.props.departmentsListRequest();
        }
    }

    addDepartment(){
        this.setState({
            department: {},
            current: ''
        });
    }

    handlerSelect(e){
        let {departments} = this.props;
        departments.forEach((item) => {
            if(e.key === item.code){
                this.setState({
                    department:item,
                    current:e.key
                });
            }
        });
    }

    deleteDepartment(){
        this.setState({
            delVisible: true
        });
    }

    handlerDelSureClick(){
        let {lang} = this.props;
        let departmentId = this.state.department.id;
        if(departmentId){
            delDepartment(departmentId).then(({response, body}) => {
                message.success(lang.deletedSuccessfully);
                this.setState({
                    delVisible:false,
                    current:'',
                    department:{}
                });
            }).then(() => {
                this.props.departmentsListRequest();
            }).catch(err => {
                this.setState({
                    delVisible:false
                });
                this.props.setError(err);
            });
        }else{
            message.error(lang.selectDeleteDepartment);
        }
    }

    handlerDelCancel(){
        this.setState({
            delVisible:false
        });
    }

    handlerSaveDepartmentForm(formData){
        let {lang} = this.props;
        let departmentId = this.state.department.id;
        let parentId = 0;
        let children = [];
        let department = {
            id:departmentId,
            code:formData.code,
            name:formData.name,
            parentId:parentId,
            children:children
        };
        if(departmentId){
            editDepartment(department).then(({response, body}) => {
                message.success(lang.editSuccessfully);
            }).then(() => {
                this.props.departmentsListRequest();
            }).then(() => {
                this.setState({
                    current:formData.code
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            department = {
                code:formData.code,
                name:formData.name,
                parentId:parentId,
                children:children
            };
            addDepartment(department).then(({response, body}) => {
                message.success(lang.addSuccessfully);
            }).then(() => {
                this.props.departmentsListRequest();
            }).then(() => {
                this.setState({
                    current:formData.code
                });
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: DepartmentManagementPage,
    stateProps: [
        'lang',
        'departments'
    ],
    actionProps: [
        'setError',
        'departmentsListRequest'
    ]
});