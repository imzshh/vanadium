/**
 * Created by benyue.liu on 2016/4/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Menu,Tree,TreeSelect} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;
const MenuItem = Menu.Item;
const TreeNode = Tree.TreeNode;

/**
 * 左边用户导航区
 */
class UserManagementLeftNav extends Component {
    render(){
        const {lang,userMgrFormData} = this.props;
        return (
             <Menu>
                 <MenuItem onClick={this.handlerSelectUsersList.bind(this)}>hahhh</MenuItem>
                 <MenuItem onClick={this.handlerSelectUsersList.bind(this)}>hdadadsdahh</MenuItem>
             </Menu>
        )
    }

    handlerSelectUsersList(){

    }
}

/**
 *  用户管理页面的表单填写区
 */
class UserManagementForm extends Component {
    render(){
        const formCss = {
            marginTop:'1em',
            boder:'0.2em solid red'
        };
        const {lang,userMgrFormData} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        return (
            <Form method='post' horizontal style={formCss} form={this.props.form}>
                <FormItem {...formItemLayout} label={lang.loginUName}>
                    <Input type="text" disabled='true'/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.loginPassword}>
                    <Input type="text" disabled='true'/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.userName}>
                    <Input type="text"/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.userEmail}>
                    <Input type="text"/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.userMobilePhone}>
                    <Input type="text"/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.department}>
                    <TreeSelect/>
                </FormItem>
                <Row type="flex" justify="center">
                    <UserManagementRightNav lang={lang} userMgrFormData={userMgrFormData}/>
                </Row>
                <Row type="flex" justify="center">
                    <Button>{lang.save}</Button>
                </Row>
            </Form>
        )
    }
}

/**
 *  右边的多级导航选择区
 */
class UserManagementRightNav extends Component {
    render(){
        const rightNavCss = {
            border:'0.2em solid red',
            padding:'1em'
        };
        const {lang,userMgrFormData} = this.props;
        return (
            <Tree defaultExpandAll style={rightNavCss}>
                <TreeNode title="parent 1" key="0-0">
                    <TreeNode title="parent 1-0" key="0-0-0">
                        <TreeNode title="leaf" key="0-0-0-0"/>
                        <TreeNode title="leaf" key="0-0-0-1" />
                    </TreeNode>
                    <TreeNode title="parent 1-1" key="0-0-1">
                        <TreeNode title='eeee' key="0-0-1-0" />
                    </TreeNode>
                </TreeNode>
            </Tree>
        )
    }

}

/**
 *  顶部按钮区
 */
class UserManagementButton extends Component {
    render(){
        const buttonCss = {
            marginTop:'1em'
        };
        const {lang} = this.props;
        return (
            <Row type="flex" justify="start" style={buttonCss}>
                <Col span='4'>
                    <Button type="primary" onClick={this.handlerAddClick.bind(this)}>{lang.add}</Button>
                </Col>
                <Col span='5'>
                    <Button type="primary" onClick={this.handlerChangePasClick.bind(this)}>{lang.changePassword}</Button>
                </Col>
                <Col span='4'>
                    <Button type="primary" onClick={this.handlerDelClick.bind(this)}>{lang.delete}</Button>
                </Col>
            </Row>
        )
    }

    handlerAddClick(){

    }

    handlerChangePasClick(){

    }

    handlerDelClick(){

    }
}
UserManagementForm = createForm()(UserManagementForm);
class UserManagementPage extends Component {
    render(){
        const {lang,userMgrFormData} = this.props;
        return (
            <div className="v-mini-page">
                <h2>{lang.userManagement}</h2>
                <UserManagementButton lang={lang}/>
                <Row type="flex" justify="start">
                    <Col span='10'>
                        <UserManagementLeftNav lang={lang} userMgrFormData={userMgrFormData}/>
                    </Col>
                    <Col span='14'>
                        <UserManagementForm lang={lang} userMgrFormData={userMgrFormData}/>
                    </Col>
                </Row>
            </div>
        )
    }
}

UserManagementPage.contextTypes = {
    history: PropTypes.object.isRequired
};


export default reduxUtility.connectComponent({
    component: UserManagementPage,
    stateProps: [
        'lang',
        'userMgrFormData'
    ],
    actionProps: [
        'clearError',
        'userManagementFormDataRequest'
    ]
});