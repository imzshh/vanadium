/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Menu,message,Modal} from 'antd';
import {addDepartment,editDepartment,delDepartment} from '../apis/departmentsApi';
import VForm from '../components/VForm';

const MenuItem = Menu.Item;
const confirm = Modal.confirm;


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
        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };
        return(
            <VForm items={items} actions={actions} data={department} layout={layout} onSubmitData={this.props.onSubmitData}></VForm>
        )
    }
}

class DepartmentManagementPage extends Component{

    constructor(props){
        super(props);
        this.state = {
            department:{},
            current:''
        };
    }

    render(){
        let {lang,departments} = this.props;
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id} id={item.id}>{item.name}</MenuItem>;
        });

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.addDepartment.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.deleteDepartment.bind(this)}>{lang.delete}</Button>
                </div>
                <div className="v-setting-left-nav">
                    {
                        departments && departments.length ?
                        <Menu selectedKeys={[this.state.current]} onClick={this.handlerSelect.bind(this)}>
                            {loopMenu(departments)}
                        </Menu> :
                        <div className="v-no-data-prompt">{lang.noData}</div>
                    }
                </div>
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <DepartmentForm lang={lang} department={this.state.department} onSubmitData={this.handlerSaveDepartmentForm.bind(this)}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let {departments} = this.props;
        if (!departments || !departments.length) {
            this.props.departmentsListRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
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
            if(e.key == item.id){
                this.setState({
                    department:item,
                    current:e.key
                });
            }
        });
    }

    deleteDepartment(){
        let self = this;
        let {lang} = this.props;
        confirm({
            title: lang.confirmDeleteDepartment,
            onOk() {
                self.handlerDelSureClick();
            },
            onCancel() {}
        });
    }

    handlerDelSureClick(){
        let {lang} = this.props;
        let departmentId = this.state.department.id;
        if(departmentId){
            delDepartment(departmentId).then(({response, body}) => {
                message.success(lang.deletedSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        current:'',
                        department:{}
                    });
                }
            }).then(() => {
                this.props.departmentsListRequest();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            message.error(lang.selectDeleteDepartment);
        }
    }

    handlerSaveDepartmentForm(formData){
        let {lang} = this.props;
        let departmentId = this.state.department.id;
        let parentId = this.state.department.parentId;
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
                if(this.isMountedFlag){
                    this.setState({
                        current:formData.code
                    });
                }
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
                if(this.isMountedFlag){
                    this.setState({
                        current:formData.code
                    });
                }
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