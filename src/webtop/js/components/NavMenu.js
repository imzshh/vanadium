/**
 * Created by idas on 2016/8/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Badge,Modal,Tooltip} from 'antd';

class NavMenu extends Component {

    render(){
        let {data,current,pendingIssues,lang} = this.props;
        let menus = [];
        if(data && data.length){
            data.forEach(item => {
                let title = item.name;
                if(item.id == 'issues'){
                    let issueCount = 0;
                    if(pendingIssues){
                        issueCount = pendingIssues.length;
                    }
                    title = <div>
                            {item.name}<Badge count={issueCount} overflowCount={10} style={{marginTop: '-3px'}}/>
                        </div>;
                }
                if(!item.url){
                    title = <Tooltip placement="topLeft" title={lang.enterpriseEditionFeatures}>
                                <span className="v-no-company-show">{title}</span>
                        </Tooltip>;
                }
                let menuHtml = <Menu.Item key={item.id}>{title}</Menu.Item>;
                menus.push(menuHtml);
            });
        }
        return (
            <div className="v-div-horizontal">
                <Menu selectedKeys={[current]} mode="horizontal" className='v-navMenu-li-border' onClick={this.handleMenuClick.bind(this)}>
                    {menus}
                </Menu>
            </div>
        )
    }

    componentWillMount(){
        this.pushPageUrl();
    }

    componentDidMount(){
        const {pendingIssues,listPendingIssuesRequest,routes} = this.props;
        if(routes && routes.length > 1 && routes[1].path.indexOf('PSProcess') != -1){
            if(!pendingIssues || !pendingIssues.length){
                listPendingIssuesRequest();
            }
        }
    }

    pushPageUrl(){
        const {data,routes,context,routeLevel} = this.props;
        if(data && data.length){
            if(routes && (routes.length == 1 || routes.length == 2)){
                let path = data[0].url,defaultPath = data[0].url;
                data.forEach(item => {
                    defaultPath = defaultPath || item.url;
                    if(routeLevel || routeLevel === 0){
                        if(routes && routes[routeLevel] && (routes[routeLevel].path.indexOf(item.id) != -1)){
                            path = item.url;
                        }
                    }
                });
                let openUrl = path || defaultPath;
                if(routes[1] && routes[1].path === 'notifications'){
                    openUrl = '/notifications';
                }
                openUrl && context && context.router.push(openUrl);
            }
        }
    }

    handleMenuClick(e){
        const {data,context,current} = this.props;
        // if(current == e.key){
        //     return;
        // }
        if(data){
            let url = data[0].url;
            data.forEach(item => {
                if(e.key == item.id){
                    url = item.url;
                }
            });
            if(url){
                context.router.push(url);
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: NavMenu,
    stateProps: [
        'lang',
        'pendingIssues'
    ],
    actionProps: [
        'setError',
        'listPendingIssuesRequest'
    ]
});