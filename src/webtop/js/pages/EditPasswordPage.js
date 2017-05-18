/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Form,Input,message} from 'antd';
import {editPwd} from '../apis/editPasswordApi';
const createForm = Form.create;
const FormItem = Form.Item;

class EditPasswordForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            oldPassword:'',
            newPassword:'',
            confirmPassword:''
        };
    }

    render(){
        let {lang} = this.props;
        const marginTop = {
            marginTop:'1em'
        };
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 18}
        };
        const formItemLayoutNotLabel = {
            wrapperCol: { span: 18,offset: 5}
        };
        return(
            <Form horizontal>
                <FormItem {...formItemLayout} label={lang.passwordOld}>
                    <Input type="password" value={this.state.oldPassword} onChange={this.handlerPasswordOldChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.newPassword}>
                    <Input type="password" value={this.state.newPassword} onChange={this.handlerNewPasswordChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.confirmPassword}>
                    <Input type="password" value={this.state.confirmPassword} onChange={this.handlerConfirmPasswordChange.bind(this)}/>
                </FormItem>
                <FormItem {...formItemLayoutNotLabel}>
                    <Button type="primary" onClick={this.handlerEdit.bind(this)}>{lang.menuItemEdit}</Button>
                </FormItem>
            </Form>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handlerPasswordOldChange(e){
        this.setState({
            oldPassword:e.target.value
        });
    }
    handlerNewPasswordChange(e){
        this.setState({
            newPassword:e.target.value
        });
    }
    handlerConfirmPasswordChange(e){
        this.setState({
            confirmPassword:e.target.value
        });
    }
    handlerEdit(){
        const {lang} = this.props;
        let oldPassword = this.state.oldPassword;
        let newPassword = this.state.newPassword;
        let confirmPassword = this.state.confirmPassword;
        if(oldPassword){
            if(newPassword === confirmPassword){
                let options = {
                    oldPassword:oldPassword,
                    newPassword:confirmPassword
                };
                editPwd(options).then(({response, body}) => {
                    message.success(lang.passwordChangedSuccessfully);
                    if(this.isMountedFlag){
                        this.setState({
                            oldPassword:'',
                            newPassword:'',
                            confirmPassword:''
                        });
                    }
                }).catch(err => {
                    this.props.setError(err);
                });
            }else{
                message.error(lang.twoPasswordsDiffer);
            }
        }else{
            message.error(lang.oldPasswordNotNull);
        }
    }
}

EditPasswordForm = createForm()(EditPasswordForm);
class EditPasswordPage extends Component {
    render(){
        let {lang} = this.props;
        return(
            <div className="v-only-form">
                <EditPasswordForm lang={lang}/>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: EditPasswordPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});