/**
 * Created by benyue.liu on 2016/9/28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as currentUserApi from '../apis/currentUserApi';
import {Form,Button,Input,Row,message} from 'antd';
const FormItem = Form.Item;
class PersonalBasicInfoPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            userProfile: {
                name: '',
                email: '',
                mobile: ''
            }
        };
    }

    render(){
        const {lang} = this.props;
        const {userProfile} = this.state;
        const marginTop = {
            marginTop:'1em'
        };
        const formItemLayout= {
            labelCol: { span: 7 },
            wrapperCol: { span: 16,offset:1 }
        };
        return (
            <div className="v-only-form">
                <Form form={this.props.form} horizontal>
                    <FormItem {...formItemLayout} label={lang.fullName}>
                        <Input type="text" value={userProfile ? userProfile.name : ''} onChange={this.handleNameChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.email}>
                        <Input type="text" value={userProfile ? userProfile.email : ''} onChange={this.handleEmailChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.phoneNum}>
                        <Input type="text" value={userProfile ? userProfile.mobile : ''} onChange={this.handleMobileChange.bind(this)}/>
                    </FormItem>
                    <Row style={marginTop} type="flex" justify="center">
                        <Button type="primary" onClick={this.handleSureEditCurrentUserBasicInfo.bind(this)}>{lang.menuItemEdit}</Button>
                    </Row>
                </Form>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {appState} = this.props;
        if(appState && appState.currentUser){
            this.reSetUser(appState.currentUser);
        }
    }

    componentDidUpdate(nextProps){
        const {appState} = this.props;
        if(nextProps.appState != appState){
            if(appState && appState.currentUser){
                this.reSetUser(appState.currentUser);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleNameChange(e){
        const user = {name:e.target.value};
        this.reSetUser(user);
    }

    handleEmailChange(e){
        const user = {email:e.target.value};
        this.reSetUser(user);
    }

    handleMobileChange(e){
        const user = {mobile:e.target.value};
        this.reSetUser(user);
    }

    reSetUser(user){
        if(!user){
            return;
        }
        const {userProfile} = this.state;
        if(userProfile){
            user = Object.assign({},userProfile,user);
        }
        this.setState({
            userProfile: user
        });
    }

    handleSureEditCurrentUserBasicInfo(){
        const {lang} = this.props;
        const {userProfile} = this.state;
        if(!userProfile || !userProfile.name){
            message.error(lang.noSettingUserName);
            return;
        }
        const options = {
            id: userProfile.id,
            name: userProfile.name,
            email: userProfile.email,
            mobile: userProfile.mobile
        };
        currentUserApi.setCurrentUser({userProfile:options}).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
                this.setState({
                    userProfile: body.userProfile
                });
            }
        }).then(() => {
            this.props.loadAppInitialState();
        }).catch(err => {
            if(this.isMountedFlag){
                this.props.setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: PersonalBasicInfoPage,
    stateProps: [
        'appState',
        'groups',
        'lang'
    ],
    actionProps: [
        'setError',
        'loadAppInitialState',
    ]
});
