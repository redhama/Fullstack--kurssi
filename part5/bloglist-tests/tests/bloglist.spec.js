const { test, expect, describe, beforeEach } = require('@playwright/test')
const { loginWith, createNewBlog } = require('./helper')

describe('Bloglist app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Matti Luukkainen',
        username: 'mluukkai',
        password: 'salainen'
      }
    })

    await page.goto('/')
  })

  test('frontpage can be opened',  async ({ page }) => {
    const locator = page.getByText('Log in to application')
    await expect(locator).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'luukkai', 'alainen')
      const notification = page.getByText('wrong username or password')
      
      await expect(notification).toBeVisible()
      await expect(notification).toHaveCSS('color', 'rgb(255, 0, 0)')
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
    })

    test('new blog can be created', async({ page }) => {
      await createNewBlog(page, "Testi 1", "Testaaja 1", "wwww.testi.com")

      await expect(page.getByText('Testi 1 by Testaaja 1 added')).toBeVisible()
      await expect(page.getByText('Testi 1 Testaaja 1').first()).toBeVisible()
    })

    describe('Blog', () => {
      beforeEach(async ({ page }) => {
        await createNewBlog(page, "Testi 1", "Testaaja 1", "wwww.testi.com")
      })

      test('blogs can be liked', async({ page }) => {
        await page.getByRole('button', { name: 'show' }).click()
        await page.getByRole('button', { name: 'like' }).click()

        await expect(page.getByText('Likes: 1')).toBeVisible()
      })

      test('blogs can be removed', async({ page }) => {
        await page.getByRole('button', { name: 'show' }).click()
        await page.getByRole('button', { name: 'remove' }).click()

        await expect(page.getByText('Testi 1').first()).not.toBeVisible()
      })

      test('only the blog creator can see the blog delete button', async({ request, page }) => {  // Tee uusiksi, vain omistajan pitäisi nähdä Delete nappula
        await request.post('/api/users', {
          data: {
            name: 'Toinen user',
            username: 'seconduser',
            password: 'salainen'
          }
        })

        await page.getByRole('button', { name: 'logout' }).click()
        
        await loginWith(page, 'seconduser', 'salainen')
        await page.getByRole('button', { name: 'show' }).click()
        await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
      })      
    })

    test.only('blogs are listed by the most likes', async({ page }) => {  // Lisää uusi ominaisuus Frontendin puolelle, kysymys kuuluu: milloin päivitetään? 
      await createNewBlog(page, '1 Blog', '1 Author', 'www.1Author.com')
      await page.getByRole('button', { name: 'show' }).nth(0).click()
      await page.getByRole('button', { name: 'like' }).nth(0).click()
      await expect(page.getByText('1 Blog').nth(0)).toBeVisible()

      await createNewBlog(page, '2 Blog', '2 Author', 'www.2Author.com')
      await page.getByRole('button', { name: 'show' }).nth(0).click()
      await page.getByRole('button', { name: 'like' }).nth(0).click()
      await page.getByRole('button', { name: 'like' }).nth(0).click()
      await expect(page.getByText('2 Blog').nth(0)).toBeVisible()


      // Tee 5 blogia
      // Joko testaan teon jälkeen tai tekojen välissä onko oletettu järjestys oikea
    })
  })
})